import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    async create(createProductDto: CreateProductDto) {
        const product = this.productRepository.create(createProductDto);
        return await this.productRepository.save(product);
    }

    async findAll() {
        return await this.productRepository.find();
    }

    async findOne(id: string) {
        const product = await this.productRepository.findOne({ where: { id } });
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async update(id: string, updateProductDto: UpdateProductDto) {
        const product = await this.findOne(id);
        Object.assign(product, updateProductDto);
        return await this.productRepository.save(product);
    }

    async remove(id: string) {
        const product = await this.findOne(id);
        return await this.productRepository.remove(product);
    }

    async increaseStock(id: string, amount: number) {
        const product = await this.findOne(id);
        product.stock += amount;
        return await this.productRepository.save(product);
    }

    async decreaseStock(id: string, amount: number) {
        const product = await this.findOne(id);
        if (product.stock < amount) {
            throw new Error('Not enough stock available');
        }
        product.stock -= amount;
        return await this.productRepository.save(product);
    }
}
