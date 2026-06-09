package com.electricity.controller;

import com.electricity.dto.ConsumerRequest;
import com.electricity.model.Consumer;
import com.electricity.service.ConsumerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/consumers")
@RequiredArgsConstructor
public class ConsumerController {

    private final ConsumerService consumerService;

    @GetMapping
    public ResponseEntity<List<Consumer>> list(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(consumerService.findAll(search));
    }

    @PostMapping
    public ResponseEntity<Consumer> create(@Valid @RequestBody ConsumerRequest request) {
        Consumer created = consumerService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Consumer> get(@PathVariable String id) {
        return ResponseEntity.ok(consumerService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Consumer> update(@PathVariable String id, @Valid @RequestBody ConsumerRequest request) {
        return ResponseEntity.ok(consumerService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        consumerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
