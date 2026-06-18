import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PlacesService } from './places.service';
import { CreatePlaceDto } from './dto/create-place.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';

@ApiTags('Places')
@Controller('places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Post()
  @ApiOperation({ summary: 'Tambah tempat baru' })
  @ApiResponse({ status: 201, description: 'Tempat berhasil dibuat' })
  create(@Body() createPlaceDto: CreatePlaceDto) {
    return this.placesService.create(createPlaceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Ambil semua tempat' })
  @ApiResponse({ status: 200, description: 'Daftar semua tempat' })
  findAll() {
    return this.placesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ambil detail satu tempat berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'ID tempat', example: 1 })
  @ApiResponse({ status: 200, description: 'Detail tempat' })
  @ApiResponse({ status: 404, description: 'Tempat tidak ditemukan' })
  findOne(@Param('id') id: string) {
    return this.placesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update data tempat berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'ID tempat', example: 1 })
  @ApiResponse({ status: 200, description: 'Tempat berhasil diupdate' })
  @ApiResponse({ status: 404, description: 'Tempat tidak ditemukan' })
  update(@Param('id') id: string, @Body() updatePlaceDto: UpdatePlaceDto) {
    return this.placesService.update(+id, updatePlaceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus tempat berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'ID tempat', example: 1 })
  @ApiResponse({ status: 200, description: 'Tempat berhasil dihapus' })
  @ApiResponse({ status: 404, description: 'Tempat tidak ditemukan' })
  remove(@Param('id') id: string) {
    return this.placesService.remove(+id);
  }
}
