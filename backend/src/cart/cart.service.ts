import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { ProductsService } from '../products/products.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CartService {
    constructor(
        @InjectRepository(Cart)
        private readonly cartRepository: Repository<Cart>,
        @InjectRepository(CartItem)
        private readonly cartItemRepository: Repository<CartItem>,
        private readonly productsService: ProductsService,
    ) { }

    async getCart(user: User): Promise<Cart> {
        let cart = await this.cartRepository.findOne({
            where: { user: { id: user.id } },
            relations: ['items', 'items.product'],
        });

        if (!cart) {
            cart = this.cartRepository.create({ user });
            cart = await this.cartRepository.save(cart);
            cart.items = []; // Initialize empty items for immediate return structure
        }

        return cart;
    }

    async addItem(user: User, addCartItemDto: AddCartItemDto) {
        const cart = await this.getCart(user);
        const product = await this.productsService.findOne(addCartItemDto.productId);

        if (product.stock < addCartItemDto.quantity) {
            throw new BadRequestException('Not enough stock available');
        }

        const existingItem = cart.items.find((item) => item.product.id === product.id);

        if (existingItem) {
            existingItem.quantity += addCartItemDto.quantity;
            if (existingItem.quantity > product.stock) {
                throw new BadRequestException('Cannot add more than available stock');
            }
            await this.cartItemRepository.save(existingItem);
        } else {
            const newItem = this.cartItemRepository.create({
                cart,
                product,
                quantity: addCartItemDto.quantity,
            });
            await this.cartItemRepository.save(newItem);
        }

        return this.getCart(user);
    }

    async removeItem(user: User, itemId: string) {
        const cart = await this.getCart(user);
        const item = cart.items.find((i) => i.id === itemId);

        if (!item) {
            throw new NotFoundException('Item not found in cart');
        }

        await this.cartItemRepository.remove(item);
        return this.getCart(user);
    }

    async clearCart(user: User) {
        const cart = await this.getCart(user);
        if (cart.items.length > 0) {
            await this.cartItemRepository.remove(cart.items);
        }
        return this.getCart(user);
    }
}
