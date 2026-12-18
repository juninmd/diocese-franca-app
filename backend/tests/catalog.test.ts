import { getCatalog } from '../src/utils/catalog';

describe('índices do catálogo', () => {
  const catalog = getCatalog();

  it('priestsById devolve o mesmo objeto de priests para todos os ids', () => {
    expect(catalog.priestsById.size).toBe(catalog.priests.length);
    catalog.priests.forEach((priest) => {
      expect(catalog.priestsById.get(priest.id)).toBe(priest);
    });
  });

  it('priestsByChurch equivale ao filtro por churchIds/churchId preservando a ordem', () => {
    catalog.churches.forEach((church) => {
      const expected = catalog.priests.filter((p) => (p.churchIds || [p.churchId]).includes(church.id));
      expect(catalog.priestsByChurch.get(church.id) || []).toEqual(expected);
    });
  });

  it('padre que atende mais de uma paróquia aparece em todas elas', () => {
    const shared = catalog.priests.find((p) => (p.churchIds || []).length > 1);
    if (!shared) return;
    shared.churchIds!.forEach((churchId) => {
      expect(catalog.priestsByChurch.get(churchId)).toContainEqual(shared);
    });
  });
});
