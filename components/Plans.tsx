import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

type Currency = 'COP' | 'USD';

/**
 * Tasa de referencia para mostrar los precios en dólares a visitantes de otros países.
 * Se cobra en COP; este valor solo sirve para la conversión aproximada.
 * Actualizarla si la TRM se mueve mucho (dic. 2026: ~3.450–3.520).
 */
const COP_PER_USD = 3500;

// Precios de los servicios opcionales, en COP.
const DIGITIZATION_FROM_COP = 200000;
const TRAINING_FROM_COP = 250000;
const PRIORITY_SUPPORT_MONTHLY_COP = 49900;

const CURRENCY_STORAGE_KEY = 'ganiaCurrency';

/** COP para quien está en Colombia (zona horaria de Bogotá), USD para el resto. Respeta la última elección. */
const getInitialCurrency = (): Currency => {
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved === 'COP' || saved === 'USD') return saved;
    return Intl.DateTimeFormat().resolvedOptions().timeZone === 'America/Bogota' ? 'COP' : 'USD';
  } catch {
    return 'COP';
  }
};

interface PlanRow {
  key: string;
  animals: string;
  farms: string;
  users: string;
  crops: string;
  /** Lotes de aves activos al tiempo (plan_limits.max_bird_lots). */
  birdLots: string;
  /** Preguntas a la IA al mes para toda la cuenta (plan_limits.ai_questions_month). */
  aiQuestions: string;
  /** PDF, gráficas de peso y CSV de finanzas (plan_limits.feature_*). */
  reports: boolean;
  /** Lector de chips y báscula por Bluetooth, pesaje en manga (plan_limits.feature_equipos_bluetooth). */
  equipment: boolean;
  /** Precio anual en COP; 0 = gratis, null = cotización. Solo se cobra anual. */
  annualCop: number | null;
  featured?: boolean;
}

// Mismos valores que plan_templates y plan_limits en la BD de GanIA (planes por cuenta, 16 dic 2026).
const PLAN_ROWS: PlanRow[] = [
  { key: 'free', animals: '30', farms: '1', users: '1', crops: '3', birdLots: '1', aiQuestions: '5', reports: false, equipment: false, annualCop: 0 },
  { key: 'basic', animals: '250', farms: '2', users: '3', crops: '5', birdLots: '3', aiQuestions: '50', reports: true, equipment: true, annualCop: 199000 },
  { key: 'finca', animals: '1.000', farms: '5', users: '6', crops: '7', birdLots: '10', aiQuestions: '150', reports: true, equipment: true, annualCop: 399000, featured: true },
  { key: 'pro', animals: '3.000', farms: '10', users: '10', crops: '10', birdLots: '20', aiQuestions: '400', reports: true, equipment: true, annualCop: 699000 },
  { key: 'hacienda', animals: '8.000', farms: '20', users: '20', crops: '15', birdLots: '40', aiQuestions: '1.000', reports: true, equipment: true, annualCop: 1499000 },
  { key: 'corporate', animals: 'Ilimitado', farms: 'Ilimitado', users: 'Ilimitado', crops: 'Ilimitado', birdLots: 'Ilimitado', aiQuestions: 'Ilimitado', reports: true, equipment: true, annualCop: null },
];

const formatCop = (value: number) => `$${Math.round(value).toLocaleString('es-CO')}`;

/** Dólares redondeados al entero, para que el anual se lea como un precio limpio. */
const copToUsd = (cop: number) => Math.round(cop / COP_PER_USD);

const formatUsd = (value: number, decimals = 0) =>
  `US$${value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

const formatAnnual = (cop: number, currency: Currency) =>
  currency === 'COP' ? formatCop(cop) : formatUsd(copToUsd(cop));

/** En USD se divide el anual ya redondeado, para que anual y mensual cuadren entre sí. */
const formatMonthly = (annualCop: number, currency: Currency) =>
  currency === 'COP' ? formatCop(annualCop / 12) : formatUsd(copToUsd(annualCop) / 12, 2);

/** Precio suelto en un texto (servicios opcionales): lleva el código de moneda. */
const formatInline = (cop: number, currency: Currency) =>
  currency === 'COP' ? `${formatCop(cop)} COP` : formatUsd(copToUsd(cop));

const CURRENCIES: Currency[] = ['COP', 'USD'];

const Plans: React.FC = () => {
  const { t } = useTranslation();
  const [currency, setCurrency] = useState<Currency>(getInitialCurrency);

  const changeCurrency = (next: Currency) => {
    setCurrency(next);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      /* sin localStorage (modo privado): la elección dura solo esta visita */
    }
  };

  return (
    <section id="planes" className="py-16 sm:py-24 lg:py-32 bg-gray-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-emerald-600 font-black uppercase tracking-[0.3em] text-xs mb-4">{t('plans.subtitle')}</h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-4">{t('plans.title')}</h3>
          <p className="text-gray-600 font-medium max-w-2xl mx-auto">{t('plans.description')}</p>
        </div>

        <div className="flex items-center justify-end gap-3 mb-4">
          <span id="plans-currency-label" className="text-sm font-bold text-gray-600">{t('plans.currency_label')}</span>
          <div role="group" aria-labelledby="plans-currency-label" className="inline-flex rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
            {CURRENCIES.map(code => (
              <button
                key={code}
                type="button"
                onClick={() => changeCurrency(code)}
                aria-pressed={currency === code}
                className={`px-4 py-1.5 rounded-lg text-sm font-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  currency === code ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="bg-emerald-950 text-white">
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_plan')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_animals')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_farms')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_users')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_crops')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_birds')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_ai')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_reports')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_equipment')}</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_annual')} ({currency})</th>
                <th className="py-4 px-4 sm:px-6 font-black text-sm">{t('plans.col_monthly')}</th>
              </tr>
            </thead>
            <tbody>
              {PLAN_ROWS.map((row, idx) => (
                <tr
                  key={row.key}
                  className={`border-t border-gray-100 ${row.featured ? 'bg-emerald-50' : idx % 2 === 1 ? 'bg-gray-50/60' : 'bg-white'}`}
                >
                  <td className="py-4 px-4 sm:px-6 font-bold text-gray-900">
                    {t(`plans.name_${row.key}`)}
                    {row.featured && (
                      <span className="ml-2 align-middle text-[10px] font-black uppercase tracking-widest bg-emerald-600 text-white px-2 py-1 rounded-full">
                        {t('plans.most_requested')}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.animals}</td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.farms}</td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.users}</td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.crops}</td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.birdLots}</td>
                  <td className="py-4 px-4 sm:px-6 text-gray-700 font-medium">{row.aiQuestions}</td>
                  <td className="py-4 px-4 sm:px-6 font-bold">
                    {row.reports ? (
                      <span className="text-emerald-700" aria-label={t('plans.included')}>✓</span>
                    ) : (
                      <span className="text-gray-400" aria-label={t('plans.not_included')}>—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 sm:px-6 font-bold">
                    {row.equipment ? (
                      <span className="text-emerald-700" aria-label={t('plans.included')}>✓</span>
                    ) : (
                      <span className="text-gray-400" aria-label={t('plans.not_included')}>—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-gray-900 font-bold">
                    {row.annualCop === null ? t('plans.quote') : row.annualCop === 0 ? t('plans.free_price') : formatAnnual(row.annualCop, currency)}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-gray-500 font-medium text-sm">
                    {row.annualCop ? formatMonthly(row.annualCop, currency) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 space-y-2 text-sm text-gray-600 font-medium max-w-3xl">
          <p className="font-bold text-emerald-700">{t('plans.note_annual')}</p>
          {currency === 'USD' && <p>{t('plans.note_usd', { rate: COP_PER_USD.toLocaleString('es-CO') })}</p>}
          <p>{t('plans.note_account')}</p>
          <p>{t('plans.note_farm_data')}</p>
          <p>{t('plans.note_ai')}</p>
          <p>{t('plans.note_reports')}</p>
          <p>{t('plans.note_equipment')}</p>
          <p>{t('plans.note_hectares')}</p>
          <p>{t('plans.note_birds')}</p>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="font-black text-gray-900 mb-3">{t('plans.addons_title')}</h4>
            <ul className="space-y-1 text-gray-600 text-sm font-medium">
              <li>
                <a
                  href="https://wa.me/573005487221?text=Hola,%20quiero%20cotizar%20usuarios%20o%20fincas%20adicionales%20en%20GanIA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  {t('plans.addon_users')}
                </a>
              </li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="font-black text-gray-900 mb-3">{t('plans.optional_title')}</h4>
            <ul className="space-y-1 text-gray-600 text-sm font-medium">
              <li>{t('plans.optional_ai_upload')}</li>
              <li>{t('plans.optional_digitization', { price: formatInline(DIGITIZATION_FROM_COP, currency) })}</li>
              <li>{t('plans.optional_training', { price: formatInline(TRAINING_FROM_COP, currency) })}</li>
              <li>{t('plans.optional_support', { price: formatInline(PRIORITY_SUPPORT_MONTHLY_COP, currency) })}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <a href="https://app.ganiapp.com/login" className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-center hover:bg-emerald-700 transition-all shadow-md">
            {t('plans.cta_start')}
          </a>
          <a
            href="https://wa.me/573005487221?text=Hola,%20quiero%20cotizar%20el%20plan%20Corporativo%20de%20GanIA"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-transparent text-emerald-700 border-2 border-emerald-600 px-8 py-4 rounded-2xl font-black text-center hover:bg-emerald-50 transition-all"
          >
            {t('plans.cta_quote')}
          </a>
        </div>
      </div>
    </section>
  );
};

export default Plans;
