package com.electricity.service;

import com.electricity.dto.ConnectionTypeSliceDTO;
import com.electricity.dto.ConsumptionDTO;
import com.electricity.dto.MonthlySummaryDTO;
import com.electricity.dto.TopConsumerDTO;
import com.electricity.exception.ResourceNotFoundException;
import com.electricity.model.ConnectionType;
import com.electricity.model.ConsumptionRecord;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.repository.ConsumptionRepository;
import com.electricity.repository.ConsumerRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConsumptionService {

    private final ConsumptionRepository consumptionRepository;
    private final ConsumerRepository consumerRepository;
    private final AlertService alertService;

    @Transactional
    public ConsumptionRecord addReading(ConsumptionDTO dto) {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Only administrators can add readings");
        }

        Consumer consumer = consumerRepository.findById(dto.getConsumerId())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found"));

        if (dto.getCurrentReading() < dto.getPreviousReading()) {
            throw new IllegalArgumentException("Current reading must be greater than or equal to previous reading");
        }

        int units = dto.getCurrentReading() - dto.getPreviousReading();
        if (units < 0) {
            throw new IllegalArgumentException("Units consumed cannot be negative");
        }

        consumptionRepository.findByConsumerIdAndMonthAndYear(dto.getConsumerId(), dto.getMonth(), dto.getYear())
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Consumption for this month already exists for the consumer");
                });

        ConsumptionRecord record = ConsumptionRecord.builder()
                .consumerId(consumer.getId())
                .meterNumber(consumer.getMeterNumber())
                .month(dto.getMonth())
                .year(dto.getYear())
                .unitsConsumed(units)
                .previousReading(dto.getPreviousReading())
                .currentReading(dto.getCurrentReading())
                .recordedAt(Instant.now())
                .recordedBy(user.getEmail())
                .build();
        ConsumptionRecord saved = consumptionRepository.save(record);

        if (units > 400) {
            alertService.createHighUsageAlert(consumer.getId(), units);
        }

        return saved;
    }

    public List<ConsumptionRecord> findByConsumer(String consumerId) {
        assertConsumerAccess(consumerId);
        return consumptionRepository.findByConsumerIdOrderByYearDescMonthDesc(consumerId);
    }

    public List<MonthlySummaryDTO> monthlySummary(Integer limit, String consumerId) {
        AppUserDetails user = SecurityUtils.currentUser();
        int months = limit == null || limit < 1 ? 12 : Math.min(limit, 36);

        List<ConsumptionRecord> records;
        if (user.getRole() == Role.ADMIN) {
            if (consumerId != null && !consumerId.isBlank()) {
                records = consumptionRepository.findByConsumerIdOrderByYearDescMonthDesc(consumerId);
            } else {
                records = consumptionRepository.findAllByOrderByYearDescMonthDesc();
            }
        } else {
            Consumer self = consumerRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Consumer profile not found"));
            records = consumptionRepository.findByConsumerIdOrderByYearDescMonthDesc(self.getId());
        }

        Map<String, MonthlyAccumulator> map = new HashMap<>();
        for (ConsumptionRecord r : records) {
            String key = r.getYear() + "-" + r.getMonth();
            map.compute(key, (k, existing) -> {
                if (existing == null) {
                    return new MonthlyAccumulator(r.getYear(), r.getMonth(), r.getUnitsConsumed());
                }
                existing.addRecord(r.getUnitsConsumed());
                return existing;
            });
        }

        List<MonthlySummaryDTO> list = map.values().stream()
                .map(acc -> MonthlySummaryDTO.builder()
                        .year(acc.getYear())
                        .month(acc.getMonth())
                        .totalUnits(acc.getTotalUnits())
                        .recordCount(acc.getRecordCount())
                        .build())
                .sorted(Comparator.comparing(MonthlySummaryDTO::getYear).thenComparing(MonthlySummaryDTO::getMonth))
                .collect(Collectors.toList());

        if (list.size() > months) {
            return list.subList(list.size() - months, list.size());
        }
        return list;
    }

    public List<TopConsumerDTO> topConsumers() {
        if (SecurityUtils.currentUser().getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }
        Map<String, Long> totals = new HashMap<>();
        for (ConsumptionRecord record : consumptionRepository.findAll()) {
            totals.merge(record.getConsumerId(), (long) record.getUnitsConsumed(), Long::sum);
        }
        return totals.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> {
                    Consumer consumer = consumerRepository.findById(entry.getKey()).orElse(null);
                    if (consumer == null) {
                        return TopConsumerDTO.builder()
                                .consumerId(entry.getKey())
                                .name("Unknown")
                                .meterNumber("-")
                                .connectionType(null)
                                .totalUnits(entry.getValue())
                                .build();
                    }
                    return TopConsumerDTO.builder()
                            .consumerId(consumer.getId())
                            .name(consumer.getName())
                            .meterNumber(consumer.getMeterNumber())
                            .connectionType(consumer.getConnectionType())
                            .totalUnits(entry.getValue())
                            .build();
                })
                .collect(Collectors.toList());
    }

    public List<ConnectionTypeSliceDTO> connectionTypeDistribution(
            Integer fromYear,
            Integer fromMonth,
            Integer toYear,
            Integer toMonth
    ) {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin only");
        }

        EnumMap<ConnectionType, Long> totals = new EnumMap<>(ConnectionType.class);
        for (ConnectionType t : ConnectionType.values()) {
            totals.put(t, 0L);
        }

        for (Consumer consumer : consumerRepository.findAll()) {
            List<ConsumptionRecord> records = consumptionRepository.findByConsumerIdOrderByYearDescMonthDesc(consumer.getId());
            for (ConsumptionRecord r : records) {
                if (fromYear != null && fromMonth != null && toYear != null && toMonth != null) {
                    int ry = r.getYear() * 100 + r.getMonth();
                    int from = fromYear * 100 + fromMonth;
                    int to = toYear * 100 + toMonth;
                    if (ry < from || ry > to) {
                        continue;
                    }
                }
                totals.merge(consumer.getConnectionType(), (long) r.getUnitsConsumed(), Long::sum);
            }
        }

        return totals.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .map(e -> ConnectionTypeSliceDTO.builder()
                        .name(e.getKey().name())
                        .value(e.getValue())
                        .build())
                .collect(Collectors.toList());
    }

    private void assertConsumerAccess(String consumerId) {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        Consumer self = consumerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer profile not found"));
        if (!self.getId().equals(consumerId)) {
            throw new org.springframework.security.access.AccessDeniedException("Forbidden");
        }
    }

    private static class MonthlyAccumulator {
        private final int year;
        private final int month;
        private long totalUnits;
        private long recordCount;

        MonthlyAccumulator(int year, int month, long initialUnits) {
            this.year = year;
            this.month = month;
            this.totalUnits = initialUnits;
            this.recordCount = 1;
        }

        void addRecord(long units) {
            this.totalUnits += units;
            this.recordCount += 1;
        }

        int getYear() {
            return year;
        }

        int getMonth() {
            return month;
        }

        long getTotalUnits() {
            return totalUnits;
        }

        long getRecordCount() {
            return recordCount;
        }
    }
}
