import { IsArray, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Category } from '../../common/enums/category.enum';

export class CreateProductDto {
    @IsString()
    nombre: string;

    @IsString()
    description: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsInt()
    @Min(0)
    stock: number;

    @IsEnum(Category)
    category: Category;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    images?: string[];
}
