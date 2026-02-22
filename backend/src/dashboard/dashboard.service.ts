import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { OrderState } from '../common/enums/order-state.enum';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    async getMetrics() {
        // 1. Total sales count
        const totalSales = await this.orderRepository.count({
            where: { state: OrderState.PAID },
        });

        // 2. Total income
        const { totalIncome } = await this.orderRepository
            .createQueryBuilder('order')
            .select('SUM(order.total)', 'totalIncome')
            .where('order.state = :state', { state: OrderState.PAID })
            .getRawOne();

        // 3. Pending orders count
        const pendingOrders = await this.orderRepository.count({
            where: { state: OrderState.PENDING },
        });

        // 4. Products stock summary
        const allProducts = await this.productRepository.find({ select: ['id', 'stock'] });
        const totalStock = allProducts.reduce((sum, current) => sum + current.stock, 0);

        // 5. Top products - Needs a raw query for aggregation
        const topProducts = await this.orderRepository.manager
            .createQueryBuilder(OrderItem, 'orderItem')
            .leftJoinAndSelect('orderItem.product', 'product')
            .select('product.id', 'productId')
            .addSelect('product.nombre', 'productName')
            .addSelect('SUM(orderItem.quantity)', 'totalSold')
            .groupBy('product.id')
            .addGroupBy('product.nombre')
            .orderBy('"totalSold"', 'DESC')
            .limit(5)
            .getRawMany();

        return {
            totalSales,
            totalIncome: totalIncome ? Number(totalIncome).toFixed(2) : '0.00',
            pendingOrders,
            totalStock,
            topProducts: topProducts.map(tp => ({
                productId: tp.productId,
                productName: tp.productName,
                totalSold: parseInt(tp.totalSold, 10),
            })),
        };
    }
}
