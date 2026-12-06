package com.kerfaiyassine.match.config;

import com.kerfaiyassine.match.events.MatchResultEvent;
import java.util.*;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.context.annotation.*;
import org.springframework.kafka.core.*;
import org.springframework.kafka.support.serializer.JsonSerializer;

@Configuration
public class MatchResultKafkaConfig {
    @Bean
    public ProducerFactory<String, MatchResultEvent> resultProducerFactory(
            org.springframework.core.env.Environment env) {
        Map<String, Object> p = new HashMap<>();
        p.put(
                ProducerConfig.BOOTSTRAP_SERVERS_CONFIG,
                env.getProperty("spring.kafka.bootstrap-servers", "localhost:9092"));
        p.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        p.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        return new DefaultKafkaProducerFactory<>(p);
    }

    @Bean
    public KafkaTemplate<String, MatchResultEvent> resultKafkaTemplate(ProducerFactory<String, MatchResultEvent> f) {
        return new KafkaTemplate<>(f);
    }
}
