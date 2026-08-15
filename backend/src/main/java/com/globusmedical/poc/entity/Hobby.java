package com.globusmedical.poc.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "hobbies", uniqueConstraints = {
        @UniqueConstraint(name = "uk_hobby_name", columnNames = "name")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Hobby {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "hobby_id")
    private Long id;

    @Column(nullable = false, length = 100, unique = true)
    private String name;
}
