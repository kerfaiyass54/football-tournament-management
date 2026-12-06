from __future__ import annotations

import json
import logging
import os
import threading
import time
from datetime import datetime, timezone
from uuid import NAMESPACE_URL, uuid5

from kafka import KafkaConsumer, KafkaProducer
from kafka.structs import OffsetAndMetadata, TopicPartition

from .orchestrator import TournamentDrawOrchestrator
from .schemas import DrawRequest

log = logging.getLogger(__name__)


class DrawKafkaWorker:
    """Consumes draw commands and publishes correlated, at-least-once results."""

    def __init__(self, orchestrator: TournamentDrawOrchestrator):
        self.orchestrator = orchestrator
        self.bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.request_topic = os.getenv("TOURNAMENT_DRAW_REQUEST_TOPIC", "tournament.draw.requests")
        self.result_topic = os.getenv("TOURNAMENT_DRAW_RESULT_TOPIC", "tournament.draw.completed")
        self.dlq_topic = os.getenv("TOURNAMENT_DRAW_DLQ_TOPIC", "tournament.draw.dlq")
        self.group_id = os.getenv("TOURNAMENT_DRAW_GROUP_ID", "tournament-draw-agent-v1")
        self.max_attempts = max(1, int(os.getenv("KAFKA_MAX_PROCESS_ATTEMPTS", "3")))
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None
        self.producer: KafkaProducer | None = None
        self.processed_count = 0
        self.failed_count = 0
        self.last_error: str | None = None
        self.last_processed_at: str | None = None

    @property
    def running(self) -> bool:
        return bool(self.thread and self.thread.is_alive())

    def status(self) -> dict:
        return {
            "running": self.running,
            "groupId": self.group_id,
            "requestTopic": self.request_topic,
            "resultTopic": self.result_topic,
            "processedCount": self.processed_count,
            "failedCount": self.failed_count,
            "lastProcessedAt": self.last_processed_at,
            "lastError": self.last_error,
        }

    def start(self) -> None:
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.stop_event.clear()
        self.thread = threading.Thread(target=self.run, name=self.group_id, daemon=True)
        self.thread.start()

    def stop(self) -> None:
        self.stop_event.set()
        if self.thread:
            self.thread.join(timeout=10)
        if self.producer:
            self.producer.flush(timeout=5)
            self.producer.close(timeout=5)

    def _producer(self) -> KafkaProducer:
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=self.bootstrap,
                acks="all",
                retries=5,
                key_serializer=lambda value: value if isinstance(value, bytes) else str(value).encode("utf-8"),
                value_serializer=lambda value: json.dumps(value, default=str).encode("utf-8"),
            )
        return self.producer

    def process_payload(self, payload: dict) -> dict:
        request_id = str(payload.get("requestId") or payload.get("correlationId") or payload.get("eventId") or "").strip()
        tournament_id = str(payload.get("tournamentId") or "").strip()
        if not request_id or not tournament_id:
            raise ValueError("requestId and tournamentId are required")
        draw_payload = payload.get("drawRequest") or payload.get("request")
        if not isinstance(draw_payload, dict):
            raise ValueError("drawRequest object is required")
        request = DrawRequest.model_validate(draw_payload)
        result = self.orchestrator.run(request)
        return {
            "eventId": str(uuid5(NAMESPACE_URL, f"fta:tournament-draw:{request_id}")),
            "requestId": request_id,
            "tournamentId": tournament_id,
            "status": "COMPLETED",
            "result": result.model_dump(mode="json"),
            "completedAt": datetime.now(timezone.utc).isoformat(),
            "schemaVersion": 1,
        }

    def _commit(self, consumer: KafkaConsumer, message) -> None:
        consumer.commit({
            TopicPartition(message.topic, message.partition):
                OffsetAndMetadata(message.offset + 1, None)
        })

    def _publish_dlq(self, message, error: Exception) -> None:
        self._producer().send(self.dlq_topic, key=message.key, value={
            "sourceTopic": message.topic,
            "sourcePartition": message.partition,
            "sourceOffset": message.offset,
            "payload": message.value,
            "errorType": type(error).__name__,
            "error": str(error),
            "failedAt": datetime.now(timezone.utc).isoformat(),
            "consumerGroup": self.group_id,
        }).get(timeout=10)

    def run(self) -> None:
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    bootstrap_servers=self.bootstrap,
                    group_id=self.group_id,
                    enable_auto_commit=False,
                    auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode("utf-8")),
                    max_poll_records=20,
                    max_poll_interval_ms=300000,
                )
                consumer.subscribe([self.request_topic])
                while not self.stop_event.is_set():
                    batches = consumer.poll(timeout_ms=1000, max_records=20)
                    for _, messages in batches.items():
                        for message in messages:
                            error = None
                            for attempt in range(self.max_attempts):
                                try:
                                    result = self.process_payload(message.value)
                                    self._producer().send(
                                        self.result_topic,
                                        key=result["tournamentId"],
                                        value=result,
                                    ).get(timeout=10)
                                    error = None
                                    break
                                except Exception as exc:
                                    error = exc
                                    self.last_error = f"{type(exc).__name__}: {exc}"
                                    log.exception("Tournament draw request failed (%s/%s)", attempt + 1, self.max_attempts)
                                    if attempt + 1 < self.max_attempts:
                                        time.sleep(min(2 ** attempt, 8))
                            if error is not None:
                                self._publish_dlq(message, error)
                                source_payload = message.value if isinstance(message.value, dict) else {}
                                request_id = source_payload.get("requestId") or source_payload.get("correlationId") or source_payload.get("eventId")
                                tournament_id = source_payload.get("tournamentId")
                                if request_id and tournament_id:
                                    failure = {
                                        "eventId": str(uuid5(NAMESPACE_URL, f"fta:tournament-draw:{request_id}")),
                                        "requestId": request_id,
                                        "tournamentId": tournament_id,
                                        "status": "FAILED",
                                        "error": str(error),
                                        "completedAt": datetime.now(timezone.utc).isoformat(),
                                        "schemaVersion": 1,
                                    }
                                    self._producer().send(self.result_topic, key=tournament_id, value=failure).get(timeout=10)
                                self.failed_count += 1
                            else:
                                self.last_error = None
                                self.processed_count += 1
                                self.last_processed_at = datetime.now(timezone.utc).isoformat()
                                self.last_error = None
                            # Source offset advances only after the result or DLQ has been acknowledged.
                            self._commit(consumer, message)
            except Exception:
                if not self.stop_event.is_set():
                    log.exception("Tournament draw Kafka worker unavailable; reconnecting")
                    time.sleep(5)
            finally:
                if consumer:
                    consumer.close()
