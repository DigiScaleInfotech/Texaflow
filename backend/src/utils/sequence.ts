import { IsNull, ObjectLiteral, Repository } from "typeorm";

export function computeNextSequentialId(
  existingCodes: Array<string | null | undefined>,
  prefix: string,
  padLength = 0
): string {
  let maxNum = 0;

  for (const raw of existingCodes) {
    if (!raw) continue;
    const match = String(raw).match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  const next = maxNum + 1;
  const formatted = padLength > 0 ? String(next).padStart(padLength, "0") : String(next);
  return `${prefix}${formatted}`;
}

export async function generateNextScopedSequence<T extends ObjectLiteral>(options: {
  repository: Repository<T>;
  field: keyof T & string;
  prefix: string;
  organizationId?: string | null;
  padLength?: number;
}): Promise<string> {
  const { repository, field, prefix, organizationId, padLength = 0 } = options;

  const where = organizationId ? { organizationId } : { organizationId: IsNull() };
  const rows = await repository.find({
    select: [field] as any,
    where: where as any,
  });

  const codes = rows.map((row: any) => row[field] as string | null | undefined);
  return computeNextSequentialId(codes, prefix, padLength);
}
