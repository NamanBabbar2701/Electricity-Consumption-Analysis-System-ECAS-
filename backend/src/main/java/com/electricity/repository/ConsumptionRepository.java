package com.electricity.repository;

import com.electricity.model.ConsumptionRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ConsumptionRepository extends MongoRepository<ConsumptionRecord, String> {

    List<ConsumptionRecord> findByConsumerIdOrderByYearDescMonthDesc(String consumerId);

    Optional<ConsumptionRecord> findByConsumerIdAndMonthAndYear(String consumerId, int month, int year);

    List<ConsumptionRecord> findByYearAndMonth(int year, int month);

    List<ConsumptionRecord> findAllByOrderByYearDescMonthDesc();
}
