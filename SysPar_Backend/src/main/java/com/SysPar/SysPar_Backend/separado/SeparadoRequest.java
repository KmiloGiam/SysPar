package com.SysPar.SysPar_Backend.separado;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record SeparadoRequest(
		@NotEmpty @Valid List<SeparadoItemRequest> items,
		@NotBlank String nombreComprador,
		@NotNull TipoIdentificacion tipoIdentificacion,
		@NotBlank String identificacion,
		@NotBlank String direccion,
		@NotBlank String telefono,
		String caracteristicas,
		/** Abono inicial (solo se usa al crear). */
		@DecimalMin("0.0") Double abono) {
}
