package com.kerfaiyassine.match.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.stereotype.Component;

@Component
public class MatchIdempotencyIndexInitializer implements ApplicationRunner {
    private final MongoTemplate mongoTemplate;

    public MatchIdempotencyIndexInitializer(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        mongoTemplate.indexOps("matches")
                .ensureIndex(new Index().on("sourceEventId", Sort.Direction.ASC).unique().sparse());
    }
}
