package com.electricity.repository;

import com.electricity.model.Bill;
import com.electricity.model.BillStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BillRepository extends MongoRepository<Bill, String> {

    List<Bill> findByConsumerIdOrderByYearDescMonthDesc(String consumerId);

    Optional<Bill> findByConsumerIdAndMonthAndYear(String consumerId, int month, int year);

    long countByStatus(BillStatus status);

    List<Bill> findByStatusAndDueDateBefore(BillStatus status, LocalDate date);
}
