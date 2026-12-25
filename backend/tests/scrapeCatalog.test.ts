import fs from 'fs';
import path from 'path';
import { DATA_DIR } from '../src/utils/fileStore';
import { scrapeCatalogData } from '../src/utils/catalogBuilder';
import { scrapeCatalog } from '../src/scraper';
import type { Church, Mass, Priest } from '../src/types';

// Só a coleta na rede é trocada; a decisão de gravar e os arquivos são os reais (em memória).
jest.mock('../src/utils/catalogBuilder', () => ({ scrapeCatalogData: jest.fn() }));

const FILES = ['churches.json', 'masses.json', 'priests.json'];
const read = <T>(file: string): T[] => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8')) as T[];
const log = { log: jest.fn(), warn: jest.fn() };

describe('scrapeCatalog', () => {
  const churches = read<Church>('churches.json');
  const masses = read<Mass>('masses.json');
  const priests = read<Priest>('priests.json');
  let renamed: string[];

  beforeEach(() => {
    renamed = [];
    log.warn.mockClear();
    jest.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);
    jest.spyOn(fs, 'renameSync').mockImplementation((_, to) => void renamed.push(path.basename(String(to))));
  });
  afterEach(() => jest.restoreAllMocks());

  const scrape = (catalog: { churches: Church[]; masses: Mass[]; priests: Priest[] }) => {
    jest.mocked(scrapeCatalogData).mockResolvedValue(catalog);
    return scrapeCatalog({ log });
  };

  it('não grava nenhum arquivo quando só as missas vieram incompletas', async () => {
    await scrape({ churches: churches.slice(0, 30), masses: masses.slice(0, 100), priests });
    expect(renamed).toEqual([]);
    expect(log.warn).toHaveBeenCalledWith(expect.stringContaining('mantendo os arquivos atuais'));
  });

  it('não grava nenhum arquivo quando só os padres vieram vazios', async () => {
    await scrape({ churches, masses, priests: [] });
    expect(renamed).toEqual([]);
  });

  it('grava os três quando a coleta está íntegra', async () => {
    await scrape({ churches, masses, priests });
    expect(renamed).toEqual(FILES);
  });
});
