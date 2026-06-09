package com.electricity.controller;

import com.electricity.dto.BillDTO;
import com.electricity.model.Role;
import com.electricity.repository.ConsumerRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.service.BillService;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;
    private final ConsumerRepository consumerRepository;

    /**
     * Admin: all bills. Consumer: bills for the linked profile.
     */
    @GetMapping
    public ResponseEntity<List<BillDTO>> listAll() {
        AppUserDetails user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return ResponseEntity.ok(billService.findAllBillsForAdmin());
        }
        String consumerId = consumerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Consumer profile not found"))
                .getId();
        return ResponseEntity.ok(billService.findForConsumer(consumerId));
    }

    @PostMapping("/generate/{consumerId}/{month}/{year}")
    public ResponseEntity<BillDTO> generate(
            @PathVariable String consumerId,
            @PathVariable int month,
            @PathVariable int year
    ) {
        BillDTO dto = billService.generateBill(consumerId, month, year);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<BillDTO>> overdue() {
        return ResponseEntity.ok(billService.overdueBills());
    }

    @GetMapping("/{consumerId}")
    public ResponseEntity<List<BillDTO>> forConsumer(@PathVariable String consumerId) {
        return ResponseEntity.ok(billService.findForConsumer(consumerId));
    }

    @PutMapping("/{billId}/pay")
    public ResponseEntity<BillDTO> markPaid(@PathVariable String billId) {
        return ResponseEntity.ok(billService.markPaid(billId));
    }
}
