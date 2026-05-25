import { Pokemon } from './index';

describe('PokemonEntity', () => {
  it('should create a Pokemon instace', () => {
    const pokemon = new Pokemon();
    expect(pokemon).toBeInstanceOf(Pokemon);
  });
  it('should have these properties', () => {
    const pokemon = new Pokemon();
    pokemon.id = 1;
    pokemon.hp = 10;
    pokemon.name = 'Prueba';
    pokemon.type = 'Test';
    pokemon.sprites = ['prueba.png'];

    expect(pokemon).toHaveProperty('id');
    expect(pokemon).toHaveProperty('hp');
    expect(pokemon).toHaveProperty('name');
    expect(pokemon).toHaveProperty('type');
    expect(pokemon).toHaveProperty('sprites');
  });
});
