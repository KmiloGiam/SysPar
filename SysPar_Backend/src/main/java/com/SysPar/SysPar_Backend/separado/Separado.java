package com.SysPar.SysPar_Backend.separado;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.SysPar.SysPar_Backend.producto.Producto;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;

@Entity
public class Separado {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "producto_id")
	private Producto producto;

	@OneToMany(mappedBy = "separado", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
	@OrderBy("id ASC")
	private List<SeparadoItem> items = new ArrayList<>();

	private String nombreComprador;

	@Enumerated(EnumType.STRING)
	private TipoIdentificacion tipoIdentificacion;

	private String identificacion;
	private String direccion;
	private String telefono;

	@Column(length = 2000)
	private String caracteristicas;

	/** Valor del producto al momento de crear el separado. */
	private Double valorTotal;

	/** Total abonado (suma del historial de abonos). */
	private Double abono = 0.0;

	private LocalDate fecha;

	@OneToMany(mappedBy = "separado", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
	@OrderBy("fecha ASC, id ASC")
	private List<Abono> abonos = new ArrayList<>();

	public List<SeparadoItem> getItems() { return items; }

	public List<Abono> getAbonos() { return abonos; }

	public void agregarAbono(Abono a) {
		abonos.add(a);
		abono = (abono == null ? 0.0 : abono) + a.getMonto();
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public Producto getProducto() { return producto; }
	public void setProducto(Producto producto) { this.producto = producto; }
	public String getNombreComprador() { return nombreComprador; }
	public void setNombreComprador(String v) { this.nombreComprador = v; }
	public TipoIdentificacion getTipoIdentificacion() { return tipoIdentificacion; }
	public void setTipoIdentificacion(TipoIdentificacion v) { this.tipoIdentificacion = v; }
	public String getIdentificacion() { return identificacion; }
	public void setIdentificacion(String v) { this.identificacion = v; }
	public String getDireccion() { return direccion; }
	public void setDireccion(String v) { this.direccion = v; }
	public String getTelefono() { return telefono; }
	public void setTelefono(String v) { this.telefono = v; }
	public String getCaracteristicas() { return caracteristicas; }
	public void setCaracteristicas(String v) { this.caracteristicas = v; }
	public Double getValorTotal() { return valorTotal; }
	public void setValorTotal(Double v) { this.valorTotal = v; }
	public Double getAbono() { return abono; }
	public void setAbono(Double v) { this.abono = v; }
	public LocalDate getFecha() { return fecha; }
	public void setFecha(LocalDate v) { this.fecha = v; }
}
