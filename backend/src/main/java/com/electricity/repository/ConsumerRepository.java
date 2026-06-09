package com.electricity.repository;

import com.electricity.model.ConnectionType;
import com.electricity.model.Consumer;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ConsumerRepository extends MongoRepository<Consumer, String> {

    Optional<Consumer> findByUserId(String userId);

    Optional<Consumer> findByMeterNumber(String meterNumber);

    List<Consumer> findByConnectionType(ConnectionType connectionType);

    List<Consumer> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrMeterNumberContainingIgnoreCase(
            String name, String email, String meterNumber);
}
