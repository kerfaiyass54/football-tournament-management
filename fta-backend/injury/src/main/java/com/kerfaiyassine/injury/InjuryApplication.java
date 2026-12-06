package com.kerfaiyassine.injury;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class InjuryApplication {

    public static void main(String[] args) {
        SpringApplication.run(InjuryApplication.class, args);
    }
}
