package com.electricity.repository;

import com.electricity.model.Alert;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AlertRepository extends MongoRepository<Alert, String> {

    List<Alert> findByConsumerIdOrderByCreatedAtDesc(String consumerId);

    List<Alert> findByConsumerIdAndReadFlagOrderByCreatedAtDesc(String consumerId, boolean readFlag);

    List<Alert> findByReadFlagOrderByCreatedAtDesc(boolean readFlag);
}
