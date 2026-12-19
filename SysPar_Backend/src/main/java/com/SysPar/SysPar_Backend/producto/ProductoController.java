package com.SysPar.SysPar_Backend.producto;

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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "http://localhost:4200")
public class ProductoController {

	private final ProductoRepository repository;

	public ProductoController(ProductoRepository repository) {
		this.repository = repository;
	}

	@GetMapping
	public List<Producto> listar() {
		return repository.findAll();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public Producto crear(@Valid @RequestBody Producto producto) {
		producto.setId(null);
		return repository.save(producto);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Producto> editar(@PathVariable Long id, @Valid @RequestBody Producto datos) {
		return repository.findById(id).map(p -> {
			p.setNombre(datos.getNombre());
			p.setCategoria(datos.getCategoria());
			p.setValor(datos.getValor());
			return ResponseEntity.ok(repository.save(p));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> eliminar(@PathVariable Long id) {
		if (!repository.existsById(id)) {
			return ResponseEntity.notFound().build();
		}
		try {
			repository.deleteById(id);
		} catch (org.springframework.dao.DataIntegrityViolationException e) {
			return ResponseEntity.status(HttpStatus.CONFLICT)
					.body("El producto tiene separados asociados y no se puede eliminar");
		}
		return ResponseEntity.noContent().build();
	}
}
