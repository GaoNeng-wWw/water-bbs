import { Loaded } from '@mikro-orm/core';
import { applyDecorators, Type as NestType } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOkResponse,
  ApiProperty,
  getSchemaPath,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

type ICursorPagination<T> = {
  items: Loaded<T, never, never, never>[];
  nextCursor?: string | null;
  prevCursor?: string | null;
  hasNext?: boolean;
  hasPrev?: boolean;
  total: number;
};

export class CursorDTO {
  @IsString()
  @IsOptional()
  @ApiProperty({ description: '分页游标', required: false, type: String })
  cursor?: string;
  @IsNumber()
  @ApiProperty({ description: '每页数量', type: Number })
  @Type(() => Number)
  size: number;
}

export class CursorPagination<T> {
  @ApiProperty({ description: '数据' })
  items: T[];
  @ApiProperty({ description: '下一页的分页', nullable: true, type: String })
  nextCursor?: string | null;
  @ApiProperty({ description: '上一页的分页', nullable: true, type: String })
  prevCursor?: string | null;
  @ApiProperty({ description: '总数', type: Number })
  total: number;
  @ApiProperty({ description: '是否有下一页', type: Boolean })
  hasNext?: boolean;
  @ApiProperty({ description: '是否有上一页', type: Boolean })
  hasPrev?: boolean;
  constructor(props: ICursorPagination<T>) {
    Object.assign(this, props);
  }
}

export const ApiCursorPagination = <TModel extends NestType<any>>(
  model: TModel,
) =>
  applyDecorators(
    ApiExtraModels(CursorPagination, model),
    ApiOkResponse({
      schema: {
        allOf: [
          {
            $ref: getSchemaPath(CursorPagination),
          },
          {
            properties: {
              items: {
                type: 'array',
                items: {
                  $ref: getSchemaPath(model),
                },
              },
            },
          },
        ],
      },
    }),
  );
