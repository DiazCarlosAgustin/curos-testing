import { validate } from 'class-validator';
import { UpdatePokemonDto } from './index';

describe('UpdatePokemonDto', () => {
  it('should validate with valid data', async () => {
    const dto = new UpdatePokemonDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should be invalid if spirites is not valid type', async () => {
    const dto = new UpdatePokemonDto();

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
    const dto = new UpdatePokemonDto();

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
    const dto = new UpdatePokemonDto();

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
