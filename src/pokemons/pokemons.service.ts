import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { PaginationDto } from 'src/shared';
import { PokeapiPokemonResponse, PokeapiResponse } from './dto';
import { Pokemon } from './entities';

@Injectable()
export class PokemonsService {
  localCacheMap = new Map<string, Pokemon[]>();
  PokemonCacheMap = new Map<number, Pokemon>();

  create(createPokemonDto: CreatePokemonDto) {
    const pokemon: Pokemon = {
      ...createPokemonDto,
      id: new Date().getTime(),
      hp: createPokemonDto.hp ?? 0,
      sprites: createPokemonDto.spirites ?? [],
    };

    this.PokemonCacheMap.forEach((stored) => {
      if (stored.name === pokemon.name) {
        throw new BadRequestException(
          `Pokemon with name ${pokemon.name} alredy exist`,
        );
      }
    });

    this.PokemonCacheMap.set(pokemon.id, pokemon);

    return Promise.resolve(pokemon);
  }

  async findAll(paginationDto: PaginationDto): Promise<Pokemon[]> {
    const { limit = 10, page = 1 } = paginationDto;
    const offset = (page - 1) * limit;

    const cacheKey = `${limit}-${page}`;

    if (this.localCacheMap.has(cacheKey))
      return this.localCacheMap.get(cacheKey)!;

    const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;

    const response = (await fetch(url).then((res) =>
      res.json(),
    )) as PokeapiResponse;

    const pokemonPromise = response.results.map((item) => {
      const url = item.url;
      const id = url.split('/').at(-2)!;
      return this.getPokemonInformation(+id);
    });
    const pokemons = await Promise.all(pokemonPromise);
    this.localCacheMap.set(cacheKey, pokemons);
    return pokemons;
  }

  async findOne(id: number) {
    if (this.PokemonCacheMap.has(id)) {
      return this.PokemonCacheMap.get(id);
    }

    const pokemon = await this.getPokemonInformation(id);

    this.PokemonCacheMap.set(id, pokemon);

    return this.PokemonCacheMap.get(id);
  }

  async update(id: number, updatePokemonDto: UpdatePokemonDto) {
    const pokemon = await this.findOne(id);

    const updatedPokemon: Pokemon = {
      ...pokemon!,
      ...updatePokemonDto,
    };

    this.PokemonCacheMap.set(id, updatedPokemon);

    return Promise.resolve(updatedPokemon);
  }

  async remove(id: number) {
    const pokemon = await this.findOne(id);
    this.PokemonCacheMap.delete(id);

    return Promise.resolve(`Pokemon #${pokemon?.name} removed`);
  }

  private async getPokemonInformation(id: number): Promise<Pokemon> {
    const url = `https://pokeapi.co/api/v2/pokemon/${id}`;
    const response = (await fetch(url).then((res) => {
      if (res.status === 404) {
        throw new NotFoundException(`Pokemon with id ${id} not found.`);
      }
      return res.json();
    })) as PokeapiPokemonResponse;

    return {
      id: response.id,
      name: response.name,
      type: response.types[0].type.name,
      hp: response.stats[0].base_stat,
      sprites: [response.sprites.front_default, response.sprites.back_default],
    };
  }
}
