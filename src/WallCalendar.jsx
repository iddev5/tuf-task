import { useState, useEffect, useMemo, Fragment } from "react";

function formatDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

const NotesPanel = ({ displayStart, displayEnd, notesMap, setNotesMap }) => {
  const handleNoteChange = (date, text) => {
    setNotesMap((prev) => ({ ...prev, [formatDateKey(date)]: text }));
  };

  const getDatesInRange = (start, end) => {
    const dates = [];
    let current = new Date(start);
    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  // Check if single day
  if (!displayEnd || displayStart.getTime() === displayEnd.getTime()) {
    const dateKey = formatDateKey(displayStart);
    return (
      <div className="flex flex-col h-full fade-in">
        <div className="text-xs text-blue-600 font-bold mb-2 uppercase tracking-wider">
          {displayStart.toLocaleDateString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        </div>
        <textarea
          value={notesMap[dateKey] || ""}
          onChange={(e) => handleNoteChange(displayStart, e.target.value)}
          placeholder="Jot down notes here..."
          className="w-full flex-grow min-h-[200px] text-sm text-gray-700 leading-8 bg-transparent border-none focus:outline-none focus:ring-0 resize-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 31px, #e5e7eb 31px, #e5e7eb 32px)",
            lineHeight: "32px",
            paddingTop: "6px",
          }}
        />
      </div>
    );
  }

  const datesInRange = getDatesInRange(displayStart, displayEnd);
  return (
    <div className="flex flex-col h-full max-h-[300px]">
      <div className="text-xs text-blue-600 flex gap-1 font-bold mb-4 uppercase tracking-wider">
        <span>{displayStart.toLocaleDateString()}</span>
        <span className="text-gray-800">to</span>
        <span>{displayEnd.toLocaleDateString()}</span>
      </div>
      <div className="overflow-y-auto flex-grow pr-2 space-y-4 custom-scrollbar">
        {datesInRange.map((date) => {
          const dateKey = formatDateKey(date);
          return (
            <div key={dateKey} className="border-l-2 border-blue-200 pl-3 py-1">
              <h4 className="text-xs font-semibold text-gray-800 mb-1">
                {date.toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </h4>
              <textarea
                value={notesMap[dateKey] || ""}
                onChange={(e) => handleNoteChange(date, e.target.value)}
                placeholder="Add a note..."
                className="w-full text-sm text-gray-600 bg-transparent focus:outline-none resize-none"
                rows={2}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const WallCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showMonthSelector, setShowMonthSelector] = useState(false);
  const [showYearSelector, setShowYearSelector] = useState(false);

  const [rangeStart, setRangeStart] = useState(currentDate);
  const [rangeEnd, setRangeEnd] = useState(currentDate);
  const [isDragging, setIsDragging] = useState(false);

  const [notesMap, setNotesMap] = useState({});

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  useState(() => {
    setRangeStart(currentDate);
    setRangeEnd(currentDate);
  }, [currentDate]);

  const daysOfWeek = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const yearsList = Array.from({ length: 21 }, (_, i) => currentYear - 10 + i);

  const calendarGrid = useMemo(() => {
    const getDaysInMonth = (year, month) =>
      new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => {
      let day = new Date(year, month, 1).getDay();
      return day === 0 ? 6 : day - 1;
    };

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDayIdx = getFirstDayOfMonth(currentYear, currentMonth);
    const daysInPrevMonth = getDaysInMonth(currentYear, currentMonth - 1);

    let grid = [];
    let currentWeek = [];

    for (let i = 0; i < firstDayIdx; i++)
      currentWeek.unshift({ day: daysInPrevMonth - i, isCurrent: false });

    for (let i = 1; i <= daysInMonth; i++) {
      let dayOfWeek = (firstDayIdx + i - 1) % 7;
      currentWeek.push({
        day: i,
        isCurrent: true,
        isWeekend: dayOfWeek >= 5,
      });

      if (currentWeek.length === 7) {
        grid.push(currentWeek);
        currentWeek = [];
      }
    }

    let nextMonthDay = 1;
    while (currentWeek.length > 0 && currentWeek.length < 7)
      currentWeek.push({ day: nextMonthDay++, isCurrent: false });

    if (currentWeek.length > 0) grid.push(currentWeek);

    while (grid.length < 6) {
      let extraWeek = [];
      for (let i = 0; i < 7; i++)
        extraWeek.push({ day: nextMonthDay++, isCurrent: false });
      grid.push(extraWeek);
    }

    return grid;
  }, [currentYear, currentMonth]);

  useEffect(() => {
    const handleGlobalUp = () => setIsDragging(false);
    window.addEventListener("mouseup", handleGlobalUp);
    window.addEventListener("touchend", handleGlobalUp);
    return () => {
      window.removeEventListener("mouseup", handleGlobalUp);
      window.removeEventListener("touchend", handleGlobalUp);
    };
  }, []);

  const handleMonthChange = (monthIndex) => {
    setCurrentDate(new Date(currentYear, monthIndex, currentDate.getDate()));
    setShowMonthSelector(false);
  };

  const handleYearChange = (year) => {
    setCurrentDate(new Date(year, currentMonth, currentDate.getDate()));
    setShowYearSelector(false);
  };

  const handlePointerDown = (dayObj) => {
    if (!dayObj.isCurrent) return;
    const date = new Date(currentYear, currentMonth, dayObj.day);
    setRangeStart(date);
    setRangeEnd(date);
    setIsDragging(true);
  };

  const handlePointerEnter = (dayObj) => {
    if (!isDragging || !dayObj.isCurrent) return;
    setRangeEnd(new Date(currentYear, currentMonth, dayObj.day));
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);

    if (element && element.dataset.day && element.dataset.current === "true") {
      const day = parseInt(element.dataset.day, 10);
      setRangeEnd(new Date(currentYear, currentMonth, day));
    }
  };

  const displayStart =
    rangeStart && rangeEnd
      ? rangeStart < rangeEnd
        ? rangeStart
        : rangeEnd
      : rangeStart;
  const displayEnd =
    rangeStart && rangeEnd
      ? rangeStart > rangeEnd
        ? rangeStart
        : rangeEnd
      : rangeEnd;

  const isSelected = (date) => {
    if (!displayStart || !displayEnd) return false;
    return date >= displayStart && date <= displayEnd;
  };

  const isEndpoint = (date) => {
    if (!displayStart || !displayEnd) return false;
    return (
      date.getTime() === displayStart.getTime() ||
      date.getTime() === displayEnd.getTime()
    );
  };

  const getDayClass = (dayObj) => {
    if (!dayObj.isCurrent) return "text-gray-300 font-light cursor-not-allowed";

    const dateStr = new Date(currentYear, currentMonth, dayObj.day);
    let baseClass =
      "cursor-pointer transition-colors duration-150 flex items-center justify-center w-8 h-8 rounded-full mx-auto text-sm select-none touch-none ";

    if (isEndpoint(dateStr))
      return baseClass + "bg-blue-600 text-white font-bold shadow-md";
    if (isSelected(dateStr))
      return baseClass + "bg-blue-100 text-blue-800 font-semibold rounded-none";

    if (dateStr.getDate() === currentDate.getDate())
      return baseClass + "font-semibold ring-2 ring-gray-300";

    if (dayObj.isWeekend) {
      baseClass += "text-blue-500 font-bold hover:bg-gray-100 ";
    } else {
      baseClass += "text-gray-800 font-semibold hover:bg-gray-100 ";
    }

    if (notesMap[formatDateKey(dateStr)]?.trim().length > 0) {
      return (
        baseClass + "!bg-yellow-50 !border !border-yellow-200 !text-gray-900"
      );
    }

    return baseClass;
  };

  return (
    <div className="relative w-full max-w-3xl bg-white shadow-2xl rounded-sm overflow-hidden flex flex-col">
      <div className="relative h-72 w-full bg-slate-200 select-none">
        <img
          src="./hero-photo.avif"
          alt="Mountain Climber"
          className="object-cover w-full h-full pointer-events-none"
        />

        <div className="absolute bottom-6 right-8 text-right text-white z-100 flex flex-col items-end">
          <div className="relative">
            <button
              onClick={() => {
                setShowYearSelector(!showYearSelector);
                setShowMonthSelector(false);
              }}
              className="text-2xl font-light tracking-widest cursor-pointer hover:text-blue-400 transition-colors"
            >
              {currentYear}
            </button>
            {showYearSelector && (
              <div className="absolute right-0 top-8 bg-white text-gray-800 shadow-xl rounded w-24 h-48 overflow-y-auto custom-scrollbar z-50">
                {yearsList.map((y) => (
                  <button
                    key={y}
                    onClick={() => handleYearChange(y)}
                    className={`block w-full p-2 text-center text-sm cursor-pointer hover:bg-blue-50 ${y === currentYear ? "font-bold text-blue-600" : ""}`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative mt-1">
            <button
              onClick={() => {
                setShowMonthSelector(!showMonthSelector);
                setShowYearSelector(false);
              }}
              className="text-4xl font-extrabold uppercase tracking-widest cursor-pointer hover:text-blue-400 transition-colors"
            >
              {monthNames[currentMonth]}
            </button>
            {showMonthSelector && (
              <div className="absolute right-0 top-12 bg-white text-gray-800 shadow-xl rounded w-36 h-56 overflow-y-auto custom-scrollbar z-50">
                {monthNames.map((m, idx) => (
                  <button
                    key={m}
                    onClick={() => handleMonthChange(idx)}
                    className={`block w-full p-2 pl-4 text-sm cursor-pointer hover:bg-blue-50 ${idx === currentMonth ? "font-bold text-blue-600" : ""}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse md:flex-row p-8 md:p-12 gap-12 bg-white relative z-10">
        <div className="w-full md:w-1/3 flex flex-col">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 border-b border-gray-100 pb-2">
            Notes
          </h3>
          <NotesPanel
            displayStart={displayStart}
            displayEnd={displayEnd}
            notesMap={notesMap}
            setNotesMap={setNotesMap}
          />
        </div>

        <div
          className="w-full md:w-2/3 select-none"
          onTouchMove={handleTouchMove}
        >
          <div className="grid grid-cols-7 mb-4">
            {daysOfWeek.map((day, idx) => (
              <div
                key={day}
                className={`text-center text-xs font-bold ${idx >= 5 ? "text-blue-500" : "text-gray-800"}`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-4 gap-x-0 text-center relative z-10">
            {calendarGrid.map((week, weekIndex) => (
              <Fragment key={weekIndex}>
                {week.map((dayObj, dayIndex) => (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className="flex justify-center relative"
                  >
                    <div
                      data-day={dayObj.day}
                      data-current={dayObj.isCurrent}
                      onMouseDown={() => handlePointerDown(dayObj)}
                      onMouseEnter={() => handlePointerEnter(dayObj)}
                      onTouchStart={() => handlePointerDown(dayObj)}
                      className={getDayClass(dayObj)}
                    >
                      {dayObj.day}
                    </div>
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WallCalendar;
