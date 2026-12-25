// The winter season: every year from 25 December to 1 January (both included), in the
// visitor's own time zone, the site gets a light snowfall and a few small festive touches.
// Nothing needs changing from year to year.
//
// The site is a static export, so the date is read in the browser. A script in <head> sets
// data-season on <html> before the first paint; the touches themselves are plain CSS keyed on
// that attribute (see "Winter season" in globals.css), so nothing shifts after the page loads.
//
// To see a season on any day, add ?season=christmas, ?season=holidays or ?season=newyear to the
// address (or ?season=off to hide it). It lasts until the page is reloaded without it.

export type Season = "christmas" | "holidays" | "newyear";

/** The season on a given day, or null for the other 357 days of the year. */
export function seasonOn(date: Date): Season | null {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11 && day === 25) return "christmas";
  if (month === 11 && day > 25) return "holidays";
  if (month === 0 && day === 1) return "newyear";
  return null;
}

/** The same rule as seasonOn, inlined for <head>. Keep the two in step. It also sets
 *  --season-year, the year the New Year greeting names. */
export const seasonScript = `(function(){try{var d=new Date(),m=d.getMonth(),n=d.getDate(),s=m===11&&n===25?"christmas":m===11&&n>25?"holidays":m===0&&n===1?"newyear":"",q=/[?&]season=(christmas|holidays|newyear|off)(&|$)/.exec(location.search);if(q)s=q[1]==="off"?"":q[1];if(s){var r=document.documentElement;r.setAttribute("data-season",s);r.style.setProperty("--season-year",'"'+(d.getFullYear()+(m>5?1:0))+'"')}}catch(e){}})()`;
