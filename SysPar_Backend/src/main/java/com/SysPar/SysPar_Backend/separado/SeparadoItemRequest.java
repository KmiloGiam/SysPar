package com.SysPar.SysPar_Backend.separado;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SeparadoItemRequest(
		@NotNull Long productoId,
		@NotNull @Min(1) Integer cantidad) {
}
