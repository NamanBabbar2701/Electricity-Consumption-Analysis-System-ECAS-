package com.electricity.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "alerts")
public class Alert {

    @Id
    private String id;

    @Field("consumerId")
    private String consumerId;

    @Field("message")
    private String message;

    @Field("type")
    private AlertType type;

    @Field("isRead")
    private boolean readFlag;

    @Field("createdAt")
    private Instant createdAt;
}
