import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsService } from './pokemons.service';
import { CreatePokemonDto } from './dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Pokemon } from './entities';

describe('PokemonsService', () => {
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PokemonsService],
    }).compile();

    service = module.get<PokemonsService>(PokemonsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a pokemon and saved in cache', async () => {
    const data = {
      name: 'Cansoso',
      type: 'Electric',
    } as CreatePokemonDto;

    const result = await service.create(data);

    expect(result).toEqual(
      expect.objectContaining({
        name: data.name,
        type: data.type,
        sprites: [],
        hp: 0,
        id: expect.any(Number) as number,
      }),
    );
    expect(service.PokemonCacheMap.has(result.id)).toBeTruthy();
    expect(service.PokemonCacheMap.get(result.id)).toEqual(result);
  });

  it('should create a exist pokemon name', async () => {
    const data = {
      name: 'Cansoso',
      type: 'Electric',
    } as CreatePokemonDto;
    await service.create(data);

    try {
      await service.create(data);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(`Pokemon with name ${data.name} alredy exist`);
    }
  });

  it('should return pokemon if exists', async () => {
    const id = 1;
    const result = await service.findOne(id);

    expect(result).toEqual({
      id: 1,
      name: 'bulbasaur',
      type: 'grass',
      hp: 45,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
      ],
    });
  });

  it('should return 404 error if pokemon does not exists', async () => {
    const id = 400_000;

    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    await expect(service.findOne(id)).rejects.toThrow(
      `Pokemon with id ${id} not found.`,
    );
  });

  it('should find all pokemons and cache', async () => {
    const limit = 10,
      page = 1;

    const pokemons = await service.findAll({ limit, page });

    expect(pokemons).toBeInstanceOf(Array<Pokemon>);
    expect(pokemons.length).toBe(limit);
    expect(service.localCacheMap.has(`${limit}-${page}`)).toBeTruthy();
    expect(service.localCacheMap.get(`${limit}-${page}`)).toEqual(pokemons);
  });
  it('should find all pokemons using the cache', async () => {
    const limit = 10,
      page = 1;

    await service.findAll({ limit, page });
    const pokemons = await service.findAll({ limit, page });
    expect(pokemons).toBeInstanceOf(Array<Pokemon>);
  });

  it('should check properties of the pokemons', async () => {
    const id = 1;
    const result = await service.findOne(id);

    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('name');
    expect(result).toEqual(
      expect.objectContaining({
        id: id,
        hp: expect.any(Number) as number,
      }),
    );
  });

  it('should update a pokemon by id and cache', async () => {
    const dataToUpdate = {
      hp: 100,
    };

    const result = await service.update(1, dataToUpdate);

    expect(service.PokemonCacheMap.has(1)).toBeTruthy();
    expect(service.PokemonCacheMap.get(1)).toEqual(
      expect.objectContaining({
        hp: 100,
        id: 1,
      }),
    );

    expect(result).toEqual(
      expect.objectContaining({
        hp: dataToUpdate.hp,
        id: result.id,
      }),
    );
  });

  it('should update not exist the pokemon id', async () => {
    const dataToUpdate = {
      hp: 100,
    };

    try {
      await service.update(40000, dataToUpdate);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(`Pokemon with id ${40000} not found.`);
    }

    expect(service.PokemonCacheMap.has(40000)).toBeFalsy();
  });

  it('should remove a pokemon', async () => {
    const id = 1;

    const pokemon = await service.findOne(id);

    const result = await service.remove(id);

    expect(result).toBe(`Pokemon #${pokemon?.name} removed`);
  });

  it('should remove not exist the pokemon id', async () => {
    try {
      await service.remove(40000);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(`Pokemon with id ${40000} not found.`);
    }

    expect(service.PokemonCacheMap.has(40000)).toBeFalsy();
  });
});
