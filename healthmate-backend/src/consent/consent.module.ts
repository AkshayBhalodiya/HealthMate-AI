import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConsentController } from './consent.controller';
import { ConsentService } from './consent.service';
import { Consent, ConsentSchema } from './schemas/consent.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Consent.name, schema: ConsentSchema }]),
  ],
  controllers: [ConsentController],
  providers: [ConsentService],
  exports: [ConsentService, MongooseModule],
})
export class ConsentModule {}
