package com.kerfaiyassine.Train;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@SpringBootApplication(scanBasePackages = {"com.kerfaiyassine.Train", "com.kerfaiyassine.train"})
@EnableMongoRepositories(basePackages = "com.kerfaiyassine.train.repositories")
public class TrainApplication {
    public static void main(String[] args) {
        SpringApplication.run(TrainApplication.class, args);
    }
}
