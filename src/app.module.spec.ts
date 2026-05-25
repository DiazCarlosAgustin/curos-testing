import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PokemonsModule } from './pokemons/pokemons.module';
import { AppModule } from './app.module';

describe('AppModule', () => {
  let appController: AppController;
  let appService: AppService;
  let pokemonsModule: PokemonsModule;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    appController = module.get<AppController>(AppController);
    appService = module.get<AppService>(AppService);
    pokemonsModule = module.get<PokemonsModule>(PokemonsModule);
  });

  it('should be define with proper elements', () => {
    expect(appController).toBeDefined();
    expect(appService).toBeDefined();
    expect(pokemonsModule).toBeDefined();
  });
});
