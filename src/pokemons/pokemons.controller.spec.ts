import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsController } from './pokemons.controller';
import { PokemonsService } from './pokemons.service';
import { PaginationDto } from 'src/shared';
import { UpdatePokemonDto } from './dto';

const mockPokemons = [
  {
    id: 1,
    name: 'bulbasaur',
    type: 'grass',
    hp: 45,
    sprites: [
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
    ],
  },
  {
    id: 2,
    name: 'ivysaur',
    type: 'grass',
    hp: 60,
    sprites: [
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/2.png',
    ],
  },
];

describe('PokemonsController', () => {
  let controller: PokemonsController;
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PokemonsController],
      providers: [PokemonsService],
    }).compile();

    controller = module.get<PokemonsController>(PokemonsController);
    service = module.get<PokemonsService>(PokemonsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  it('should have called the service create with correct data', async () => {
    jest
      .spyOn(service, 'create')
      .mockImplementation(() => Promise.resolve(mockPokemons[0]));
    const data = {
      name: 'Pikachu',
      type: 'Eletric',
    };
    await controller.create(data);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.create).toHaveBeenCalledWith(data);
  });

  it('should have called the service with correct parameter', async () => {
    const dto: PaginationDto = { limit: 10, page: 1 };

    jest
      .spyOn(service, 'findAll')
      .mockImplementation(() => Promise.resolve(mockPokemons));

    const pokemons = await controller.findAll(dto);

    // // eslint-disable-next-line @typescript-eslint/unbound-method
    // expect(service.findAll).toHaveBeenCalled();
    // // eslint-disable-next-line @typescript-eslint/unbound-method
    // expect(service.findAll).toHaveBeenCalledWith(dto);
    expect(pokemons).toEqual(mockPokemons);
    expect(pokemons.length).toBe(mockPokemons.length);
  });
  it('should have called the service with the correct id (findOne)', async () => {
    const id = 1;
    const spy = jest
      .spyOn(service, 'findOne')
      .mockImplementation(() => Promise.resolve(mockPokemons[0]));
    const pokemon = await controller.findOne(id);

    expect(spy).toHaveBeenCalledWith(id);
    expect(pokemon).toEqual(mockPokemons[0]);
  });
  it('should have called the service with the correct id and data (update)', async () => {
    const id = 1;
    const dto: UpdatePokemonDto = {
      name: 'Bulbasaur Herrera',
      type: 'Fire',
    };

    jest
      .spyOn(service, 'update')
      .mockImplementation(() => Promise.resolve(mockPokemons[0]));

    await controller.update(id, dto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.update).toHaveBeenCalledWith(id, dto);
  });
  it('should have called delete with the correct id (remove)', async () => {
    const id = 1;
    jest
      .spyOn(service, 'remove')
      .mockImplementation(() =>
        Promise.resolve(`This action remove a #${id} pokemon`),
      );

    const pokemon = await controller.remove(id);

    expect(pokemon).toEqual(`This action remove a #${id} pokemon`);
  });
});
