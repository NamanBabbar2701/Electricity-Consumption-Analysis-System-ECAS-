package com.electricity.config;

import com.electricity.model.Bill;
import com.electricity.model.BillStatus;
import com.electricity.model.ConnectionType;
import com.electricity.model.ConsumptionRecord;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.model.User;
import com.electricity.repository.BillRepository;
import com.electricity.repository.ConsumptionRepository;
import com.electricity.repository.ConsumerRepository;
import com.electricity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class AdminDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ConsumerRepository consumerRepository;
    private final ConsumptionRepository consumptionRepository;
    private final BillRepository billRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User admin = userRepository.save(User.builder()
                .username("admin")
                .email("admin@electricity.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .createdAt(Instant.now())
                .build());

        List<Consumer> seededConsumers = new ArrayList<>();
        ConnectionType[] types = {
                ConnectionType.DOMESTIC,
                ConnectionType.DOMESTIC,
                ConnectionType.COMMERCIAL,
                ConnectionType.COMMERCIAL,
                ConnectionType.INDUSTRIAL
        };
        int[][] monthlyUnits = {
                {120, 140, 160, 210, 250, 420},
                {90, 95, 100, 110, 115, 130},
                {300, 320, 340, 360, 380, 410},
                {150, 160, 170, 180, 190, 200},
                {800, 820, 850, 900, 950, 1000}
        };

        for (int i = 0; i < 5; i++) {
            String suffix = String.valueOf(i + 1);
            User user = userRepository.save(User.builder()
                    .username("consumer" + suffix)
                    .email("consumer" + suffix + "@demo.com")
                    .password(passwordEncoder.encode("Consumer@123"))
                    .role(Role.CONSUMER)
                    .createdAt(Instant.now())
                    .build());

            Consumer consumer = consumerRepository.save(Consumer.builder()
                    .name("Sample Consumer " + suffix)
                    .email("consumer" + suffix + "@demo.com")
                    .phone("987654321" + i)
                    .address(i + " Demo Street, Sample City")
                    .meterNumber("MTR-00" + suffix)
                    .connectionType(types[i])
                    .registeredDate(LocalDate.now().minusMonths(12))
                    .userId(user.getId())
                    .build());
            seededConsumers.add(consumer);
        }

        YearMonth current = YearMonth.now();
        for (int c = 0; c < seededConsumers.size(); c++) {
            Consumer consumer = seededConsumers.get(c);
            int prev = 1000;
            for (int m = 5; m >= 0; m--) {
                YearMonth ym = current.minusMonths(m);
                int units = monthlyUnits[c][5 - m];
                ConsumptionRecord record = ConsumptionRecord.builder()
                        .consumerId(consumer.getId())
                        .meterNumber(consumer.getMeterNumber())
                        .month(ym.getMonthValue())
                        .year(ym.getYear())
                        .unitsConsumed(units)
                        .previousReading(prev)
                        .currentReading(prev + units)
                        .recordedAt(Instant.now())
                        .recordedBy(admin.getEmail())
                        .build();
                consumptionRepository.save(record);
                prev += units;
            }
        }

        Consumer first = seededConsumers.get(0);
        YearMonth billMonth = current.minusMonths(1);
        ConsumptionRecord lastMonth = consumptionRepository
                .findByConsumerIdAndMonthAndYear(first.getId(), billMonth.getMonthValue(), billMonth.getYear())
                .orElseThrow();

        BigDecimal energy = calculateSlabAmount(lastMonth.getUnitsConsumed());
        BigDecimal tax = energy.multiply(new BigDecimal("0.18")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = energy.add(tax).setScale(2, RoundingMode.HALF_UP);
        BigDecimal rate = lastMonth.getUnitsConsumed() == 0 ? BigDecimal.ZERO
                : energy.divide(BigDecimal.valueOf(lastMonth.getUnitsConsumed()), 4, RoundingMode.HALF_UP);

        billRepository.save(Bill.builder()
                .consumerId(first.getId())
                .meterNumber(first.getMeterNumber())
                .month(billMonth.getMonthValue())
                .year(billMonth.getYear())
                .unitsConsumed(lastMonth.getUnitsConsumed())
                .ratePerUnit(rate)
                .totalAmount(energy.setScale(2, RoundingMode.HALF_UP))
                .taxAmount(tax)
                .finalAmount(total)
                .dueDate(LocalDate.of(billMonth.getYear(), billMonth.getMonthValue(), 1).plusMonths(1).plusDays(14))
                .status(BillStatus.PENDING)
                .generatedAt(Instant.now())
                .paidAt(null)
                .build());
    }

    private BigDecimal calculateSlabAmount(int units) {
        if (units <= 0) {
            return BigDecimal.ZERO;
        }
        int remaining = units;
        BigDecimal amount = BigDecimal.ZERO;

        int first = Math.min(remaining, 100);
        amount = amount.add(BigDecimal.valueOf(first).multiply(new BigDecimal("3.50")));
        remaining -= first;

        if (remaining <= 0) {
            return amount;
        }
        int second = Math.min(remaining, 100);
        amount = amount.add(BigDecimal.valueOf(second).multiply(new BigDecimal("5.00")));
        remaining -= second;

        if (remaining <= 0) {
            return amount;
        }
        int third = Math.min(remaining, 300);
        amount = amount.add(BigDecimal.valueOf(third).multiply(new BigDecimal("7.00")));
        remaining -= third;

        if (remaining > 0) {
            amount = amount.add(BigDecimal.valueOf(remaining).multiply(new BigDecimal("9.00")));
        }
        return amount;
    }
}
