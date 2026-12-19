package com.SysPar.SysPar_Backend.separado;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.SysPar.SysPar_Backend.producto.Producto;
import com.SysPar.SysPar_Backend.producto.ProductoRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/separados")
@CrossOrigin(origins = "http://localhost:4200")
public class SeparadoController {

	private final SeparadoRepository repository;
	private final ProductoRepository productos;

	public SeparadoController(SeparadoRepository repository, ProductoRepository productos) {
		this.repository = repository;
		this.productos = productos;
	}

	@GetMapping
	public List<Separado> listar() {
		return repository.findAll();
	}

	@PostMapping
	public ResponseEntity<?> crear(@Valid @RequestBody SeparadoRequest req) {
		Producto producto = productos.findById(req.productoId()).orElse(null);
		if (producto == null) {
			return ResponseEntity.badRequest().body("El producto no existe");
		}
		if (req.abono() > producto.getValor()) {
			return ResponseEntity.badRequest().body("El abono no puede superar el valor del producto");
		}
		Separado s = new Separado();
		s.setProducto(producto);
		s.setValorTotal(producto.getValor());
		s.setFecha(LocalDate.now());
		aplicar(s, req);
		return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(s));
	}

	@PutMapping("/{id}")
	public ResponseEntity<?> editar(@PathVariable Long id, @Valid @RequestBody SeparadoRequest req) {
		Separado s = repository.findById(id).orElse(null);
		if (s == null) {
			return ResponseEntity.notFound().build();
		}
		Producto producto = productos.findById(req.productoId()).orElse(null);
		if (producto == null) {
			return ResponseEntity.badRequest().body("El producto no existe");
		}
		// Si cambia el producto, se toma el valor actual del nuevo producto
		if (!producto.getId().equals(s.getProducto().getId())) {
			s.setProducto(producto);
			s.setValorTotal(producto.getValor());
		}
		if (req.abono() > s.getValorTotal()) {
			return ResponseEntity.badRequest().body("El abono no puede superar el valor del producto");
		}
		aplicar(s, req);
		return ResponseEntity.ok(repository.save(s));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> eliminar(@PathVariable Long id) {
		if (!repository.existsById(id)) {
			return ResponseEntity.notFound().build();
		}
		repository.deleteById(id);
		return ResponseEntity.noContent().build();
	}

	private void aplicar(Separado s, SeparadoRequest req) {
		s.setNombreComprador(req.nombreComprador());
		s.setTipoIdentificacion(req.tipoIdentificacion());
		s.setIdentificacion(req.identificacion());
		s.setDireccion(req.direccion());
		s.setTelefono(req.telefono());
		s.setCaracteristicas(req.caracteristicas());
		s.setAbono(req.abono());
	}
}
