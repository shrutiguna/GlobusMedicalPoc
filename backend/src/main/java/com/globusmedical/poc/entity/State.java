package com.globusmedical.poc.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "states", uniqueConstraints = {
        @UniqueConstraint(name = "uk_country_state_code", columnNames = {"country_id", "state_code"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class State {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "state_id")
    private Long id;

    @Column(name = "state_name", nullable = false, length = 100)
    private String stateName;

    @Column(name = "state_code", nullable = false, length = 10)
    private String stateCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "country_id", nullable = false, foreignKey = @ForeignKey(name = "fk_state_country"))
    private Country country;
}
