package com.SysPar.SysPar_Backend.separado;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Crea el historial para separados anteriores a la tabla de abonos
 * (tenían un abono total pero ningún registro de historial).
 */
@Component
public class HistorialAbonosMigracion implements CommandLineRunner {

	private final SeparadoRepository repository;

	public HistorialAbonosMigracion(SeparadoRepository repository) {
		this.repository = repository;
	}

	@Override
	public void run(String... args) {
		List<Separado> todos = repository.findAll();
		for (Separado s : todos) {
			boolean cambio = false;
			if (s.getItems().isEmpty() && s.getProducto() != null) {
				double unitario = s.getValorTotal() != null ? s.getValorTotal() : s.getProducto().getValor();
				s.getItems().add(new SeparadoItem(s, s.getProducto(), 1, unitario));
				cambio = true;
			}
			if (s.getAbonos().isEmpty() && s.getAbono() != null && s.getAbono() > 0) {
				double total = s.getAbono();
				s.setAbono(0.0);
				s.agregarAbono(new Abono(s, total, "Abono inicial"));
				cambio = true;
			}
			if (cambio) {
				repository.save(s);
			}
		}
	}
}
