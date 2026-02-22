import { Controller, Get, Post, Param, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { OrderState } from '../common/enums/order-state.enum';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post('checkout')
    @Roles(Role.USER, Role.ADMIN) // Let users and admins checkout
    @ApiOperation({ summary: 'Checkout current user cart and create order' })
    checkout(@Request() req) {
        return this.ordersService.checkout(req.user);
    }

    @Get('my-orders')
    @Roles(Role.USER, Role.ADMIN)
    @ApiOperation({ summary: 'Get current user orders' })
    findUserOrders(@Request() req) {
        return this.ordersService.findUserOrders(req.user);
    }

    @Get()
    @Roles(Role.ADMIN, Role.EMPLOYEE)
    @ApiOperation({ summary: 'Get all orders (Admin, Employee)' })
    findAll() {
        return this.ordersService.findAll();
    }

    @Get(':id')
    @Roles(Role.ADMIN, Role.EMPLOYEE)
    @ApiOperation({ summary: 'Get a specific order by ID (Admin, Employee)' })
    findOne(@Param('id') id: string) {
        return this.ordersService.findOne(id);
    }

    @Patch(':id/state')
    @Roles(Role.ADMIN, Role.EMPLOYEE)
    @ApiOperation({ summary: 'Update an order state (Admin, Employee)' })
    updateState(@Param('id') id: string, @Body('state') state: OrderState) {
        return this.ordersService.updateState(id, state);
    }
}
