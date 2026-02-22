import { Controller, Get, Post, Body, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Cart')
@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.USER, Role.ADMIN) // Explicitly allow USER (and ADMIN if they want to test)
@ApiBearerAuth()
export class CartController {
    constructor(private readonly cartService: CartService) { }

    @Get()
    @ApiOperation({ summary: 'Get current user cart' })
    getCart(@Request() req) {
        return this.cartService.getCart(req.user);
    }

    @Post('items')
    @ApiOperation({ summary: 'Add an item to the cart' })
    addItem(@Request() req, @Body() addCartItemDto: AddCartItemDto) {
        return this.cartService.addItem(req.user, addCartItemDto);
    }

    @Delete('items/:id')
    @ApiOperation({ summary: 'Remove an item from the cart' })
    removeItem(@Request() req, @Param('id') id: string) {
        return this.cartService.removeItem(req.user, id);
    }

    @Delete()
    @ApiOperation({ summary: 'Clear the entire cart' })
    clearCart(@Request() req) {
        return this.cartService.clearCart(req.user);
    }
}
