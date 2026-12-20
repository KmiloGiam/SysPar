package com.SysPar.SysPar_Backend.separado;

import com.SysPar.SysPar_Backend.producto.Producto;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class SeparadoItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "separado_id")
	private Separado separado;

	@ManyToOne(fetch = FetchType.EAGER, optional = false)
	@JoinColumn(name = "producto_id")
	private Producto producto;

	private Integer cantidad;

	private Double valorUnitario;

	public SeparadoItem() {}

	public SeparadoItem(Separado separado, Producto producto, Integer cantidad, Double valorUnitario) {
		this.separado = separado;
		this.producto = producto;
		this.cantidad = cantidad;
		this.valorUnitario = valorUnitario;
	}

	public Long getId() { return id; }
	public Separado getSeparado() { return separado; }
	public Producto getProducto() { return producto; }
	public Integer getCantidad() { return cantidad; }
	public Double getValorUnitario() { return valorUnitario; }
}
