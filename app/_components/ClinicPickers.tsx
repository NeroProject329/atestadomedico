'use client';

import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

function PickerIcon({ name }: { name: string }) {
  const mask = `url(/assets/${name}.svg)`;
  return <span className="assetIcon" aria-hidden="true" style={{ maskImage: mask, WebkitMaskImage: mask }} />;
}

function focusLeft(event: FocusEvent<HTMLDivElement>) {
  return !event.currentTarget.contains(event.relatedTarget);
}

export function ReasonPicker({ value, reasons, onChange }: {
  value: string;
  reasons: string[];
  onChange: (value: string) => void;
}) {
  const listId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [active, open]);

  function openList(fromEnd = false) {
    const selected = reasons.indexOf(value);
    setActive(selected >= 0 ? selected + 1 : fromEnd ? reasons.length : 0);
    setOpen(true);
  }

  function closeList() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const last = reasons.length;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        closeList();
        return;
      case 'ArrowDown':
        setActive(index => Math.min(last, index + 1));
        break;
      case 'ArrowUp':
        setActive(index => Math.max(0, index - 1));
        break;
      case 'Home':
        setActive(0);
        break;
      case 'End':
        setActive(last);
        break;
      default: {
        if (event.key.length !== 1 || event.key === ' ' || event.altKey || event.ctrlKey || event.metaKey) return;
        const initial = event.key.toLocaleLowerCase('pt-BR');
        const matches = reasons.map((reason, index) => reason.toLocaleLowerCase('pt-BR').startsWith(initial) ? index + 1 : -1).filter(index => index > 0);
        if (matches.length === 0) return;
        setActive(matches.find(index => index > active) ?? matches[0]);
      }
    }
    event.preventDefault();
  }

  return (
    <div className="clinicPicker reasonPicker" onBlur={event => { if (focusLeft(event)) setOpen(false); }}>
      <label id="hero-issue-label" htmlFor="hero-issue">Motivo da solicitação <small>(opcional)</small></label>
      <button ref={trigger} className="pickerTrigger" id="hero-issue" type="button"
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-labelledby="hero-issue-label hero-issue-value" onClick={() => open ? closeList() : openList()}
        onKeyDown={event => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          openList(event.key === 'ArrowUp');
        }}>
        <span className="pickerLead"><PickerIcon name="clipboard-list-10" /></span>
        <span id="hero-issue-value" className={value ? undefined : 'pickerPlaceholder'}>{value || 'Selecione um motivo'}</span>
        <span className="pickerChevron"><PickerIcon name="chevron-down-22" /></span>
      </button>
      {open && <div ref={list} id={listId} className="pickerSurface reasonOptions" role="listbox" aria-labelledby="hero-issue-label" onKeyDown={navigate}>
        {['', ...reasons].map((reason, index) => <button key={reason} type="button" role="option"
          aria-selected={reason === value} tabIndex={index === active ? 0 : -1}
          onClick={() => { onChange(reason); closeList(); }}>
          {reason || 'Sem motivo selecionado'}
          {reason === value && <span className="pickerCheck" aria-hidden="true">✓</span>}
        </button>)}
      </div>}
    </div>
  );
}

const shortcuts = [
  { label: 'Hoje', offset: 0 },
  { label: 'Ontem', offset: 1 },
  { label: 'Anteontem', offset: 2 },
  { label: 'Há 7 dias', offset: 7 },
] as const;
const weekdays = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const shortFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

function calendarDate(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date;
}

function localDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return calendarDate(year, month - 1, day);
}

function dateValue(date: Date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function addDays(date: Date, days: number) {
  return calendarDate(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function addMonths(date: Date, months: number) {
  const start = calendarDate(date.getFullYear(), date.getMonth() + months, 1);
  const last = calendarDate(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  return calendarDate(start.getFullYear(), start.getMonth(), Math.min(last, date.getDate()));
}

export function SymptomDatePicker({ value, preset, today, onChange }: {
  value: string;
  preset: string;
  today: string;
  onChange: (date: string, preset: string) => void;
}) {
  const calendarId = useId();
  const monthId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const focusDay = useRef(false);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(value);
  const activeDay = localDate(cursor);
  const first = calendarDate(activeDay.getFullYear(), activeDay.getMonth(), 1);
  const last = calendarDate(activeDay.getFullYear(), activeDay.getMonth() + 1, 0);
  const weekCount = Math.ceil((first.getDay() + last.getDate()) / 7);

  useEffect(() => {
    if (!open || !focusDay.current) return;
    focusDay.current = false;
    calendar.current?.querySelector<HTMLButtonElement>('[data-cursor]')?.focus();
  }, [open, cursor]);

  function showCalendar() {
    focusDay.current = true;
    setCursor(value);
    setOpen(true);
  }

  function closeCalendar() {
    setOpen(false);
    trigger.current?.focus();
  }

  function selectDate(date: string, label: string) {
    onChange(date, label);
    closeCalendar();
  }

  function moveDay(next: Date) {
    const key = dateValue(next);
    if (key === cursor || next.getFullYear() < 1 || next.getFullYear() > 9999) return;
    focusDay.current = true;
    setCursor(key);
  }

  function moveMonth(months: number) {
    const next = addMonths(activeDay, months);
    if (next.getFullYear() < 1 || next.getFullYear() > 9999) return;
    setCursor(dateValue(next));
  }

  function navigateDays(event: KeyboardEvent<HTMLTableElement>) {
    let next: Date;
    switch (event.key) {
      case 'ArrowLeft': next = addDays(activeDay, -1); break;
      case 'ArrowRight': next = addDays(activeDay, 1); break;
      case 'ArrowUp': next = addDays(activeDay, -7); break;
      case 'ArrowDown': next = addDays(activeDay, 7); break;
      case 'Home': next = addDays(activeDay, -activeDay.getDay()); break;
      case 'End': next = addDays(activeDay, 6 - activeDay.getDay()); break;
      case 'PageUp': next = addMonths(activeDay, event.shiftKey ? -12 : -1); break;
      case 'PageDown': next = addMonths(activeDay, event.shiftKey ? 12 : 1); break;
      default: return;
    }
    event.preventDefault();
    moveDay(next);
  }

  return (
    <div className="datePickerGroup">
      <div className="clinicPicker datePicker" onBlur={event => { if (focusLeft(event)) setOpen(false); }}>
        <label id="symptom-date-label" htmlFor="symptom-date">Quando começaram os sintomas?</label>
        <button ref={trigger} className="pickerTrigger" id="symptom-date" type="button"
          aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? calendarId : undefined}
          aria-labelledby="symptom-date-label symptom-date-value" onClick={() => open ? closeCalendar() : showCalendar()}>
          <span className="pickerLead"><PickerIcon name="calendar-17" /></span>
          <span id="symptom-date-value">{shortFormat.format(localDate(value))}</span>
          <span className="pickerChevron"><PickerIcon name="chevron-down-22" /></span>
        </button>
        {open && <div className="pickerSurface calendarPanel" ref={calendar} id={calendarId} role="dialog" aria-label="Selecionar data de início dos sintomas"
          onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeCalendar(); } }}>
          <div className="calendarHeader">
            <button type="button" aria-label="Mês anterior" onClick={() => moveMonth(-1)}><PickerIcon name="chevron-left-19" /></button>
            <strong id={monthId} aria-live="polite">{monthFormat.format(activeDay)}</strong>
            <button type="button" aria-label="Próximo mês" onClick={() => moveMonth(1)}><PickerIcon name="chevron-right-20" /></button>
          </div>
          <table role="grid" className="calendarGrid" aria-labelledby={monthId} onKeyDown={navigateDays}>
            <thead><tr>{weekdays.map(day => <th key={day} scope="col">{day}</th>)}</tr></thead>
            <tbody>{Array.from({ length: weekCount }, (_, week) => <tr key={week}>
              {weekdays.map((day, weekday) => {
                const number = week * 7 + weekday - first.getDay() + 1;
                if (number < 1 || number > last.getDate()) return <td key={day} />;
                const date = calendarDate(first.getFullYear(), first.getMonth(), number);
                const key = dateValue(date);
                return <td key={day} aria-selected={key === value}>
                  <button type="button" tabIndex={key === cursor ? 0 : -1} data-cursor={key === cursor ? '' : undefined}
                    aria-label={dayFormat.format(date)} aria-current={key === today ? 'date' : undefined}
                    onClick={() => selectDate(key, 'Personalizado')}>{number}</button>
                </td>;
              })}
            </tr>)}</tbody>
          </table>
          <div className="calendarFooter"><button type="button" onClick={() => selectDate(today, 'Hoje')}>Selecionar hoje</button></div>
        </div>}
      </div>
      <div className="chips left" aria-label="Atalhos de data">
        {shortcuts.map(({ label, offset }) => <button key={label} type="button" aria-pressed={preset === label}
          className={preset === label ? 'active' : ''} onClick={() => onChange(dateValue(addDays(localDate(today), -offset)), label)}>{label}</button>)}
        <button type="button" className={preset === 'Personalizado' ? 'active' : ''} aria-pressed={preset === 'Personalizado'} onClick={showCalendar}>Personalizado</button>
      </div>
    </div>
  );
}
