package com.kerfaiyassine.tournament.config;

import com.kerfaiyassine.tournament.events.MatchResultEvent;
import java.util.*;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.context.annotation.*;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.*;
import org.springframework.kafka.support.serializer.JsonDeserializer;

@Configuration
public class MatchResultConsumerConfig {
    @Bean
    public ConsumerFactory<String, MatchResultEvent> resultConsumerFactory(
            org.springframework.core.env.Environment env) {
        Map<String, Object> p = new HashMap<>();
        p.put(
                ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG,
                env.getProperty("spring.kafka.bootstrap-servers", "localhost:9092"));
        p.put(ConsumerConfig.GROUP_ID_CONFIG, "tournament-standings");
        p.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        p.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, JsonDeserializer.class);
        p.put(JsonDeserializer.TRUSTED_PACKAGES, "com.kerfaiyassine.tournament.events");
        return new DefaultKafkaConsumerFactory<>(
                p, new StringDeserializer(), new JsonDeserializer<>(MatchResultEvent.class, false));
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, MatchResultEvent> kafkaListenerContainerFactory(
            ConsumerFactory<String, MatchResultEvent> f) {
        var x = new ConcurrentKafkaListenerContainerFactory<String, MatchResultEvent>();
        x.setConsumerFactory(f);
        return x;
    }
}
