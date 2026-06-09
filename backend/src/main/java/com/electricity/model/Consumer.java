package com.electricity.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "consumers")
public class Consumer {

    @Id
    private String id;

    @Field("name")
    private String name;

    @Field("email")
    private String email;

    @Field("phone")
    private String phone;

    @Field("address")
    private String address;

    @Indexed(unique = true)
    @Field("meterNumber")
    private String meterNumber;

    @Field("connectionType")
    private ConnectionType connectionType;

    @Field("registeredDate")
    private LocalDate registeredDate;

    @Indexed
    @Field("userId")
    private String userId;
}
