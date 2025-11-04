import React, { useState, useEffect } from 'react';
import './DateDisplay.css';

const DateDisplay = () => {
  const [gregorianDate, setGregorianDate] = useState(new Date());
  const [hijriDate, setHijriDate] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setGregorianDate(new Date());
    }, 1000);

    // Get Hijri date using a simple conversion
    const getHijriDate = () => {
      // This is a simplified Hijri date conversion
      // For production, you would use a proper Islamic calendar library
      const gregorianYear = gregorianDate.getFullYear();
      const gregorianMonth = gregorianDate.getMonth() + 1;
      const gregorianDay = gregorianDate.getDate();
      
      // Approximate conversion (this is simplified)
      const hijriYear = Math.floor((gregorianYear - 622) * 1.03068) + 1;
      const hijriMonth = Math.floor((gregorianMonth * 12) / 354.367) + 1;
      const hijriDay = gregorianDay;
      
      const hijriMonths = [
        'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية',
        'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
      ];
      
      const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      
      return {
        day: hijriDay,
        month: hijriMonths[Math.floor(hijriMonth) - 1] || hijriMonths[0],
        year: hijriYear,
        dayOfWeek: daysOfWeek[gregorianDate.getDay()]
      };
    };

    setHijriDate(getHijriDate());
    
    return () => clearInterval(timer);
  }, [gregorianDate]);

  const getGregorianInfo = () => {
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    
    const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    
    return {
      day: gregorianDate.getDate(),
      month: months[gregorianDate.getMonth()],
      year: gregorianDate.getFullYear(),
      dayOfWeek: daysOfWeek[gregorianDate.getDay()]
    };
  };

  const gregorianInfo = getGregorianInfo();

  return (
    <div className="date-display">
      <div className="date-container">
        <div className="gregorian-date">
          <h3>التاريخ الميلادي</h3>
          <p className="date-main">
            {gregorianInfo.dayOfWeek}، {gregorianInfo.day} {gregorianInfo.month} {gregorianInfo.year}
          </p>
        </div>
        
        <div className="hijri-date">
          <h3>التاريخ الهجري</h3>
          <p className="date-main">
            {hijriDate.dayOfWeek}، {hijriDate.day} {hijriDate.month} {hijriDate.year} هـ
          </p>
        </div>
      </div>
    </div>
  );
};

export default DateDisplay;