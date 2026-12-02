export interface MetricsResponseDTO {
	ventasTotales: TotalSales;
	totalPorStatus: TotalForStatus;
	productosVendidos: SalesProducts;
	ticketPromedio: AverageTicket;
	ventasDiarias: DailySales[];
	productosMasVendidos: MostSalesProducts[];
	ventasPorCategorias: SalesForCategory[];
}

export interface TotalSales {
	monto_total: number;
	numero_ventas: number;
}

export interface TotalForStatus {
	en_preparacion: number;
	pendiente: number;
}

export interface SalesProducts {
	total_productos: number;
	producto_top: string;
}

export interface AverageTicket {
	ticket_promedio: number;
}

export interface DailySales {
	fecha: string;
	numero_ventas: number;
	monto_total_vendido: number;
}

export interface MostSalesProducts {
	nombre_producto: string;
	monto_vendido: number;
}

export interface SalesForCategory {
	categoria: string;
	porcentaje_venta: number;
}
