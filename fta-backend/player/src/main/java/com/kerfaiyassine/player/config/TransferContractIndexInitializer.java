package com.kerfaiyassine.player.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.stereotype.Component;

@Component
public class TransferContractIndexInitializer implements ApplicationRunner {
    private final MongoTemplate mongoTemplate;

    public TransferContractIndexInitializer(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        mongoTemplate.indexOps("contracts")
                .ensureIndex(new Index().on("transferId", Sort.Direction.ASC).unique().sparse());
    }
}
