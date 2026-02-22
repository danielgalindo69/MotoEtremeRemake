import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { User } from '../users/entities/user.entity';
import { OrderState } from '../common/enums/order-state.enum';

@Injectable()
export class OrdersService {
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(OrderItem)
        private readonly orderItemRepository: Repository<OrderItem>,
        private readonly cartService: CartService,
        private readonly productsService: ProductsService,
    ) { }

    async checkout(user: User) {
        const cart = await this.cartService.getCart(user);

        if (!cart.items || cart.items.length === 0) {
            throw new BadRequestException('Cart is empty');
        }

        // Prepare order total and validate stock again to be absolutely safe
        let total = 0;
        for (const item of cart.items) {
            if (item.product.stock < item.quantity) {
                throw new BadRequestException(`Product ${item.product.nombre} does not have enough stock`);
            }
            // Calculate total
            total += item.product.price * item.quantity;
        }

        // Create order
        const order = this.orderRepository.create({
            user,
            total,
            state: OrderState.PENDING,
        });
        const savedOrder = await this.orderRepository.save(order);

        // Create order items and decrease product stock
        for (const item of cart.items) {
            // Decrease stock
            await this.productsService.decreaseStock(item.product.id, item.quantity);

            // Create order item preserving price
            const orderItem = this.orderItemRepository.create({
                order: savedOrder,
                product: item.product,
                quantity: item.quantity,
                price: item.product.price,
            });
            await this.orderItemRepository.save(orderItem);
        }

        // Clear cart after checkout
        await this.cartService.clearCart(user);

        return this.findOne(savedOrder.id);
    }

    async findOne(id: string) {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: ['items', 'items.product', 'user'],
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${id} not found`);
        }

        return order;
    }

    async findUserOrders(user: User) {
        return await this.orderRepository.find({
            where: { user: { id: user.id } },
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' },
        });
    }

    async findAll() {
        return await this.orderRepository.find({
            relations: ['items', 'items.product', 'user'],
            order: { createdAt: 'DESC' },
        });
    }

    async updateState(id: string, state: OrderState) {
        const order = await this.findOne(id);
        order.state = state;
        return await this.orderRepository.save(order);
    }
}
