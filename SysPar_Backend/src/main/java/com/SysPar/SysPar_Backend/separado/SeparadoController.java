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

	@GetMapping("/buscar")
	public List<Separado> buscar(@org.springframework.web.bind.annotation.RequestParam String q) {
		String t = q.trim();
		if (t.isEmpty()) {
			return List.of();
		}
		return repository.findByNombreCompradorContainingIgnoreCaseOrIdentificacionContainingIgnoreCase(t, t);
	}

	@PostMapping
	public ResponseEntity<?> crear(@Valid @RequestBody SeparadoRequest req) {
		Separado s = new Separado();
		String errorItems = aplicarItems(s, req.items());
		if (errorItems != null) {
			return ResponseEntity.badRequest().body(errorItems);
		}
		double inicial = req.abono() == null ? 0.0 : req.abono();
		if (inicial > s.getValorTotal()) {
			return ResponseEntity.badRequest().body("El abono no puede superar el valor total");
		}
		s.setFecha(LocalDate.now());
		aplicar(s, req);
		if (inicial > 0) {
			s.agregarAbono(new Abono(s, inicial, "Abono inicial"));
		}
		return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(s));
	}

	@PostMapping("/{id}/abonos")
	public ResponseEntity<?> abonar(@PathVariable Long id, @Valid @RequestBody AbonoRequest req) {
		Separado s = repository.findById(id).orElse(null);
		if (s == null) {
			return ResponseEntity.notFound().build();
		}
		double saldo = s.getValorTotal() - s.getAbono();
		if (req.monto() > saldo) {
			return ResponseEntity.badRequest().body("El abono supera el saldo pendiente");
		}
		s.agregarAbono(new Abono(s, req.monto(), req.nota()));
		return ResponseEntity.ok(repository.save(s));
	}

	@PutMapping("/{id}")
	public ResponseEntity<?> editar(@PathVariable Long id, @Valid @RequestBody SeparadoRequest req) {
		Separado s = repository.findById(id).orElse(null);
		if (s == null) {
			return ResponseEntity.notFound().build();
		}
		String errorItems = aplicarItems(s, req.items());
		if (errorItems != null) {
			return ResponseEntity.badRequest().body(errorItems);
		}
		if (s.getAbono() > s.getValorTotal()) {
			return ResponseEntity.badRequest().body("El valor total no puede ser menor a lo ya abonado");
		}
		aplicar(s, req);
		return ResponseEntity.ok(repository.save(s));
	}

	private String aplicarItems(Separado s, List<SeparadoItemRequest> reqItems) {
		var preciosPrevios = new java.util.HashMap<Long, Double>();
		for (SeparadoItem item : s.getItems()) {
			preciosPrevios.put(item.getProducto().getId(), item.getValorUnitario());
		}
		var nuevos = new java.util.ArrayList<SeparadoItem>();
		double total = 0.0;
		for (SeparadoItemRequest reqItem : reqItems) {
			Producto p = productos.findById(reqItem.productoId()).orElse(null);
			if (p == null) {
				return "Uno de los productos no existe";
			}
			double unitario = preciosPrevios.getOrDefault(p.getId(), p.getValor());
			nuevos.add(new SeparadoItem(s, p, reqItem.cantidad(), unitario));
			total += unitario * reqItem.cantidad();
		}
		s.getItems().clear();
		s.getItems().addAll(nuevos);
		s.setProducto(nuevos.get(0).getProducto());
		s.setValorTotal(total);
		return null;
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
	}
}
