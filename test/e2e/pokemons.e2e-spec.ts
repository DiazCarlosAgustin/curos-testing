import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { Pokemon } from 'src/pokemons/entities';

describe('PokemonsController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    // app.setGlobalPrefix('api');

    app.useGlobalPipes(
      new ValidationPipe({
        forbidNonWhitelisted: true,
        whitelist: true,
      }),
    );

    await app.init();
  });

  it('/pokemons (POST) with no body', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const messageArray = response.body.message ?? [];

    expect(response.statusCode).toBe(400);
    expect(messageArray).toContain('name must be a string');
    expect(messageArray).toContain('name should not be empty');
    expect(messageArray).toContain('type must be a string');
    expect(messageArray).toContain('type should not be empty');
  });
  it('/pokemons (POST) with no body 2', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const messageArray: string[] = response.body.message ?? [];
    const mostHaveErrorMessage = [
      'name must be a string',
      'name should not be empty',
      'type must be a string',
      'type should not be empty',
    ];

    expect(response.statusCode).toBe(400);
    expect(mostHaveErrorMessage.length).toBe(messageArray.length);
    expect(messageArray).toEqual(expect.arrayContaining(mostHaveErrorMessage));
  });
  it('/pokemons (POST) with valid body', async () => {
    const body = {
      name: 'Pikacha',
      type: 'Eletric',
    };

    const response = await request(app.getHttpServer())
      .post('/pokemons')
      .send(body);

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        ...body,
        id: expect.any(Number) as number,
      }),
    );
  });

  it('/ (GET) should return paginated list of pokemons with out query params', async () => {
    const response = await request(app.getHttpServer()).get('/pokemons');

    expect(response.statusCode).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(response.body.length).toBe(10);
    (response.body as Pokemon[]).forEach((pokemon) => {
      expect(pokemon).toHaveProperty('id');
      expect(pokemon).toHaveProperty('name');
      expect(pokemon).toHaveProperty('type');
      expect(pokemon).toHaveProperty('sprites');
      expect(pokemon).toHaveProperty('hp');
    });
  });
  it('/ (GET) should return paginated list of pokemons with query params', async () => {
    const response = await request(app.getHttpServer())
      .get('/pokemons')
      .query({ limit: 5, page: 1 });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(response.body.length).toBe(5);

    (response.body as Pokemon[]).forEach((pokemon) => {
      expect(pokemon).toHaveProperty('id');
      expect(pokemon).toHaveProperty('name');
      expect(pokemon).toHaveProperty('type');
      expect(pokemon).toHaveProperty('sprites');
      expect(pokemon).toHaveProperty('hp');
    });
  });
  it('/pokemons/:id (GET) should return pokemon by id', async () => {
    const response = await request(app.getHttpServer()).get('/pokemons/1');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('name');
    expect(response.body).toHaveProperty('type');
    expect(response.body).toHaveProperty('sprites');
    expect(response.body).toHaveProperty('hp');
    expect(response.body).toEqual({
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
  it('/pokemons/:id (GET) should return pokemon id not exist', async () => {
    const id = 400_000;
    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      message: `Pokemon with id ${id} not found.`,
      error: 'Not Found',
      statusCode: 404,
    });
  });
  it('/pokemons/:id (PATCH) should update pokemon with correct data', async () => {
    const id = 1;
    const dto = { name: 'Chorizard' };
    const currentPokemon = await request(app.getHttpServer()).get(
      `/pokemons/${id}`,
    );

    const currentBody = currentPokemon.body as Pokemon;
    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send(dto);

    expect(response.statusCode).toBe(200);
    const updatedPokemon = response.body as Pokemon;
    expect(currentBody.hp).toBe(updatedPokemon.hp);
    expect(currentBody.id).toBe(updatedPokemon.id);
    expect(currentBody.sprites).toEqual(updatedPokemon.sprites);
    expect(updatedPokemon.name).toBe(dto.name);
    expect(currentBody.type).toBe(updatedPokemon.type);
  });

  it('/pokemons/:id (PATCH) should not update pokemon not exist', async () => {
    const id = 400_000;

    const response = await request(app.getHttpServer()).patch(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      message: `Pokemon with id ${id} not found.`,
      error: 'Not Found',
      statusCode: 404,
    });
  });
  it('/pokemons/:id (DELETE) should not delete pokemon not exist', async () => {
    const id = 400_000;

    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      message: `Pokemon with id ${id} not found.`,
      error: 'Not Found',
      statusCode: 404,
    });
  });

  it('/pokemons/:id (DELETE) should remove pokemon', async () => {
    const id = 1;

    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Pokemon #bulbasaur removed');
  });
  afterEach(async () => {
    await app.close();
  });
});
