package com.SysPar.SysPar_Backend.separado;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Abono {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "separado_id")
	private Separado separado;

	private Double monto;

	private LocalDateTime fecha;

	private String nota;

	public Abono() {}

	public Abono(Separado separado, Double monto, String nota) {
		this.separado = separado;
		this.monto = monto;
		this.nota = nota;
		this.fecha = LocalDateTime.now();
	}

	public Long getId() { return id; }
	public Separado getSeparado() { return separado; }
	public Double getMonto() { return monto; }
	public LocalDateTime getFecha() { return fecha; }
	public String getNota() { return nota; }
}
