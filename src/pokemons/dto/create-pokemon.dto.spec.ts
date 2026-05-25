import { validate } from 'class-validator';
import { CreatePokemonDto } from './index';

describe('CreatePokemonDto', () => {
  it('should validate with valid data', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pika';
    dto.type = 'fire';
    dto.hp = 1;
    dto.spirites = ['test'];

    const errors = await validate(dto);
    const spiritesError = errors.find((error) => error.property === 'spirites');

    expect(errors.length).toBe(0);
    expect(spiritesError).toBeUndefined();
  });

  it('should be invalid if name is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.type = 'fire';
    dto.hp = 1;

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
  });

  it('should be invalid if type is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pika';

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'type');

    expect(nameError).toBeDefined();
  });

  it('should be invalid if spirites is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pika';
    dto.type = 'fire';
    dto.spirites = [1] as unknown[] as string[];

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'spirites');
    const constraints = nameError?.constraints;

    expect(nameError).toBeDefined();
    expect(constraints?.isString).toBeDefined();
  });

  it('should be invalid type of hp', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pika';
    dto.type = 'fire';
    dto.hp = '10' as unknown as number;

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'hp');
    const constraints = nameError?.constraints;
    expect(nameError).toBeDefined();

    expect(constraints?.isNumber).toBeDefined();
  });

  it('should be negative value hp', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pika';
    dto.type = 'fire';
    dto.hp = -1;

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'hp');
    const constraints = nameError?.constraints;
    expect(nameError).toBeDefined();

    expect(constraints?.min).toBeDefined();
  });
});
