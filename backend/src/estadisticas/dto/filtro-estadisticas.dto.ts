
import {
  IsOptional,
  IsDateString,
  Matches,
} from 'class-validator';

export class FiltroEstadisticasDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_desde debe tener formato YYYY-MM-DD',
  })
  @IsDateString({ strict: true })
  fecha_desde?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_hasta debe tener formato YYYY-MM-DD',
  })
  @IsDateString({ strict: true })
  fecha_hasta?: string;
}
